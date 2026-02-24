-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enum para tipos de ativos urbanos
CREATE TYPE asset_type AS ENUM (
    'bus',              -- Ônibus em tempo real
    'traffic_light',    -- Semáforo
    'camera',           -- Câmera de trânsito
    'air_quality',      -- Estação de qualidade do ar
    'weather_station',  -- Estação meteorológica
    'parking',          -- Estacionamento
    'bike_station'      -- Estação de bicicletas
);

-- Enum para status de semáforos (matriz universal)
CREATE TYPE traffic_light_state AS ENUM (
    'red',      -- 0
    'yellow',   -- 1
    'green'     -- 2
);

-- Tabela principal de ativos urbanos (abordagem espacial)
CREATE TABLE urban_assets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_type asset_type NOT NULL,
    external_id VARCHAR(255),  -- ID do sistema de origem (EPTC, AQICN, etc)
    name VARCHAR(255) NOT NULL,
    description TEXT,
    
    -- Geolocalização (SRID 4326 = WGS84 / GPS padrão)
    geometry GEOMETRY(Point, 4326) NOT NULL,
    
    -- Metadados dinâmicos em JSONB para flexibilidade
    metadata JSONB DEFAULT '{}'::jsonb,
    
    -- Status operacional
    is_active BOOLEAN DEFAULT true,
    last_update TIMESTAMPTZ,
    
    -- Auditoria
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Constraint de unicidade por tipo + ID externo
    UNIQUE(asset_type, external_id)
);

-- Tabela de telemetria em tempo real (ônibus, veículos)
CREATE TABLE realtime_telemetry (
    id BIGSERIAL PRIMARY KEY,
    asset_id UUID NOT NULL REFERENCES urban_assets(id) ON DELETE CASCADE,
    
    -- Posição capturada
    geometry GEOMETRY(Point, 4326) NOT NULL,
    
    -- Dados de movimento
    speed NUMERIC(5,2),        -- km/h
    heading NUMERIC(5,2),       -- Azimute 0-360°
    accuracy NUMERIC(6,2),      -- Precisão GPS em metros
    
    -- Dados específicos do contexto
    telemetry_data JSONB DEFAULT '{}'::jsonb,
    
    -- Timestamp da leitura
    timestamp TIMESTAMPTZ NOT NULL,
    received_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Índice temporal
    CONSTRAINT valid_timestamp CHECK (timestamp <= NOW() + INTERVAL '1 hour')
);

-- Tabela de estados de semáforos (histórico e predição)
CREATE TABLE traffic_light_states (
    id BIGSERIAL PRIMARY KEY,
    asset_id UUID NOT NULL REFERENCES urban_assets(id) ON DELETE CASCADE,
    
    -- Estado atual por fase (suporta múltiplas fases)
    phase_states JSONB NOT NULL,  -- Ex: {"north_south": "green", "east_west": "red"}
    
    -- Modo de operação
    is_simulated BOOLEAN DEFAULT false,  -- true = calculado offline, false = SPAT real
    
    -- Timing do ciclo (para simulação)
    cycle_duration INTEGER,      -- segundos
    phase_durations JSONB,       -- Ex: {"green": 45, "yellow": 3, "red": 52}
    
    -- Timestamp de sincronização
    sync_timestamp TIMESTAMPTZ NOT NULL,
    expires_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de câmeras e streams de vídeo
CREATE TABLE camera_streams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_id UUID NOT NULL REFERENCES urban_assets(id) ON DELETE CASCADE,
    
    -- URL do stream (m3u8 ou similar)
    stream_url TEXT NOT NULL,
    stream_type VARCHAR(50) DEFAULT 'hls',  -- hls, rtsp, mjpeg
    
    -- Headers necessários para bypass CORS
    required_headers JSONB,  -- Ex: {"Referer": "https://...", "Origin": "..."}
    
    -- Configuração de privacy
    blur_enabled BOOLEAN DEFAULT true,
    blur_faces BOOLEAN DEFAULT true,
    blur_plates BOOLEAN DEFAULT true,
    
    -- Health check
    last_check TIMESTAMPTZ,
    check_status VARCHAR(50),  -- online, offline, timeout
    response_time_ms INTEGER,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de qualidade do ar (snapshots periódicos)
CREATE TABLE air_quality_readings (
    id BIGSERIAL PRIMARY KEY,
    asset_id UUID NOT NULL REFERENCES urban_assets(id) ON DELETE CASCADE,
    
    -- Índice AQI (Air Quality Index)
    aqi INTEGER NOT NULL,
    aqi_category VARCHAR(50),  -- Good, Moderate, Unhealthy, etc
    
    -- Concentrações de poluentes (μg/m³)
    pm25 NUMERIC(8,2),
    pm10 NUMERIC(8,2),
    o3 NUMERIC(8,2),
    no2 NUMERIC(8,2),
    so2 NUMERIC(8,2),
    co NUMERIC(8,2),
    
    -- Timestamp da medição
    measured_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CONSTRAINT valid_aqi CHECK (aqi BETWEEN 0 AND 500)
);

-- Tabela de reportes cidadãos (crowdsourcing)
CREATE TABLE user_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    asset_id UUID REFERENCES urban_assets(id) ON DELETE SET NULL,
    
    -- Tipo de reporte
    report_type VARCHAR(50) NOT NULL,  -- error, validation, suggestion
    description TEXT NOT NULL,
    
    -- Localização do reporte
    geometry GEOMETRY(Point, 4326),
    
    -- Status de moderação
    status VARCHAR(50) DEFAULT 'pending',  -- pending, verified, rejected
    
    -- Metadados do usuário (anonimizado)
    user_fingerprint VARCHAR(255),  -- hash para evitar spam
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    reviewed_at TIMESTAMPTZ,
    reviewed_by VARCHAR(255)
);

-- ============================================
-- ÍNDICES DE PERFORMANCE (CRÍTICO)
-- ============================================

-- Índices espaciais (GIST) para queries geo-espaciais
CREATE INDEX idx_urban_assets_geometry ON urban_assets USING GIST(geometry);
CREATE INDEX idx_realtime_telemetry_geometry ON realtime_telemetry USING GIST(geometry);
CREATE INDEX idx_user_reports_geometry ON user_reports USING GIST(geometry);

-- Índices GIN para pesquisa em JSONB
CREATE INDEX idx_urban_assets_metadata ON urban_assets USING GIN(metadata);
CREATE INDEX idx_telemetry_data ON realtime_telemetry USING GIN(telemetry_data);

-- Índices B-tree para queries comuns
CREATE INDEX idx_urban_assets_type ON urban_assets(asset_type);
CREATE INDEX idx_urban_assets_active ON urban_assets(is_active) WHERE is_active = true;
CREATE INDEX idx_urban_assets_external_id ON urban_assets(external_id);

CREATE INDEX idx_telemetry_asset_id ON realtime_telemetry(asset_id);
CREATE INDEX idx_telemetry_timestamp ON realtime_telemetry(timestamp DESC);
CREATE INDEX idx_telemetry_asset_time ON realtime_telemetry(asset_id, timestamp DESC);

CREATE INDEX idx_traffic_light_states_asset ON traffic_light_states(asset_id);
CREATE INDEX idx_traffic_light_states_sync ON traffic_light_states(sync_timestamp DESC);

CREATE INDEX idx_camera_streams_asset ON camera_streams(asset_id);
CREATE INDEX idx_camera_streams_status ON camera_streams(check_status);

CREATE INDEX idx_air_quality_asset ON air_quality_readings(asset_id);
CREATE INDEX idx_air_quality_measured ON air_quality_readings(measured_at DESC);

-- ============================================
-- FUNÇÕES E TRIGGERS
-- ============================================

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para updated_at
CREATE TRIGGER update_urban_assets_updated_at
    BEFORE UPDATE ON urban_assets
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_camera_streams_updated_at
    BEFORE UPDATE ON camera_streams
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Função de busca por proximidade (ST_DWithin otimizado)
CREATE OR REPLACE FUNCTION get_assets_near_point(
    lat NUMERIC,
    lng NUMERIC,
    radius_meters INTEGER DEFAULT 1000,
    filter_type asset_type DEFAULT NULL
)
RETURNS TABLE(
    id UUID,
    asset_type asset_type,
    name VARCHAR,
    distance_meters NUMERIC,
    geometry GEOMETRY,
    metadata JSONB
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ua.id,
        ua.asset_type,
        ua.name,
        ST_Distance(
            ua.geometry::geography,
            ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography
        ) AS distance_meters,
        ua.geometry,
        ua.metadata
    FROM urban_assets ua
    WHERE 
        ua.is_active = true
        AND ST_DWithin(
            ua.geometry::geography,
            ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography,
            radius_meters
        )
        AND (filter_type IS NULL OR ua.asset_type = filter_type)
    ORDER BY distance_meters;
END;
$$ LANGUAGE plpgsql STABLE;

-- Função para limpar telemetria antiga (manutenção)
CREATE OR REPLACE FUNCTION cleanup_old_telemetry(days_to_keep INTEGER DEFAULT 7)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER;
BEGIN
    DELETE FROM realtime_telemetry
    WHERE timestamp < NOW() - (days_to_keep || ' days')::INTERVAL;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Comentários para documentação
COMMENT ON TABLE urban_assets IS 'Tabela central de todos os ativos urbanos com geometria espacial';
COMMENT ON TABLE realtime_telemetry IS 'Telemetria em tempo real de veículos e sensores móveis';
COMMENT ON TABLE traffic_light_states IS 'Estados históricos e simulados de semáforos';
COMMENT ON TABLE camera_streams IS 'Configuração de streams de vídeo com proxy settings';
COMMENT ON TABLE air_quality_readings IS 'Leituras periódicas de qualidade do ar (AQICN)';
COMMENT ON TABLE user_reports IS 'Reportes de cidadãos para validação crowdsourced';

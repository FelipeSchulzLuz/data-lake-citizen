# Urban Platform - Plataforma de Dados Urbanos em Tempo Real

Plataforma de monitoramento urbano em tempo real focada em Porto Alegre, integrando dados de transporte público (GTFS-RT), qualidade do ar (AQICN), câmeras de trânsito e semáforos com geolocalização espacial (PostGIS).

## 🏗️ Arquitetura

- **Backend**: Node.js + TypeScript + Express
- **Banco de Dados**: PostgreSQL 15 + PostGIS 3.3
- **Cache**: Redis 7
- **Real-time**: WebSockets / SSE (Server-Sent Events)
- **Containerização**: Docker + Docker Compose

## 🚀 Quick Start

### 1. Pré-requisitos

- Node.js >= 18
- Docker e Docker Compose
- Git

### 2. Configuração Inicial

```bash
# Clonar o repositório
git clone <seu-repo>
cd data-lake-citizen

# Copiar arquivo de ambiente
cp .env.example .env

# Editar .env com suas credenciais
# Especialmente: DB_PASSWORD, REDIS_PASSWORD, API keys (AQICN, Mapbox, etc)
```

### 3. Subir Infraestrutura (Docker)

```bash
# Subir PostgreSQL + Redis
npm run docker:up

# Verificar logs
npm run docker:logs

# Aguardar até os serviços estarem "healthy"
```

### 4. Inicializar Banco de Dados

O schema SQL é executado automaticamente pelo Docker na primeira vez. Para re-executar manualmente:

```bash
npm run db:init
```

### 5. Instalar Dependências e Rodar

```bash
# Instalar dependências
npm install

# Modo desenvolvimento (hot reload)
npm run dev

# Build para produção
npm run build
npm start
```

### 6. Testar

```bash
# Health check
curl http://localhost:3000/health

# API info
curl http://localhost:3000/api/v1
```

## 📁 Estrutura do Projeto

```
data-lake-citizen/
├── database/
│   └── init/
│       └── 01_schema.sql          # Schema PostGIS com tabelas, índices e funções
├── src/
│   ├── config/
│   │   ├── env.ts                 # Validação de env vars com Zod
│   │   ├── logger.ts              # Logger (Pino)
│   │   ├── database.ts            # Pool de conexões PostgreSQL
│   │   └── redis.ts               # Cliente Redis
│   ├── routes/                    # [TODO] Rotas da API
│   ├── services/                  # [TODO] Lógica de negócio
│   ├── workers/                   # [TODO] Workers ETL (GTFS, AQICN, etc)
│   └── server.ts                  # Entry point da API
├── docker-compose.yml             # Orquestração de containers
├── package.json
├── tsconfig.json
├── .env.example                   # Template de variáveis de ambiente
└── TODO.md                        # Roteiro completo do projeto
```

## 🗄️ Schema do Banco de Dados

### Tabelas Principais

- **`urban_assets`**: Registro central de todos os ativos urbanos (ônibus, câmeras, semáforos, estações de ar)
- **`realtime_telemetry`**: Telemetria em tempo real de veículos
- **`traffic_light_states`**: Estados históricos e simulados de semáforos
- **`camera_streams`**: Configuração de streams de vídeo (m3u8, CORS headers)
- **`air_quality_readings`**: Leituras periódicas de qualidade do ar
- **`user_reports`**: Reportes crowdsourced de cidadãos

### Tipos Customizados (ENUMs)

- `asset_type`: bus, traffic_light, camera, air_quality, weather_station, parking, bike_station
- `traffic_light_state`: red, yellow, green

### Funções Úteis

- **`get_assets_near_point(lat, lng, radius_meters, filter_type)`**: Busca espacial otimizada por proximidade
- **`cleanup_old_telemetry(days_to_keep)`**: Limpeza de dados antigos

## 🔌 APIs e Integrações

### Serviços Externos Necessários

| Serviço | Finalidade | Variável de Ambiente |
|---------|-----------|---------------------|
| **AQICN** | Qualidade do ar em tempo real | `AQICN_API_KEY` |
| **Mapbox** | Tiles de mapa e geocoding | `MAPBOX_PUBLIC_TOKEN` |
| **EPTC/Datapoa** | GTFS Realtime (ônibus POA) | `GTFS_RT_URL` |
| **DER/Arteris** | Streams de câmeras (m3u8) | URLs descobertas via DevTools |

## 🔐 Compliance e Privacidade (LGPD)

- **Privacy by Design**: Anonimização automática de faces e placas em vídeos
- **Não armazenamento**: Streams de vídeo são proxiados em memória, sem gravação em disco
- **Consentimento**: Dados públicos já anonimizados ou provenientes de APIs oficiais

## 📋 Roadmap (próximas fases)

Consulte o [TODO.md](TODO.md) para o checklist completo de desenvolvimento.

### Fase 2: ETL e Ingestão de Dados
- [ ] Worker GTFS-RT (ônibus)
- [ ] Worker AQICN (qualidade do ar)
- [ ] Map-matching engine
- [ ] Health checker de câmeras

### Fase 3: Middleware de Vídeo
- [ ] HLS Proxy Server (bypass CORS)
- [ ] Integração OpenCV para blurring
- [ ] Gestão de streams

### Fase 4: Real-time e Semáforos
- [ ] WebSocket Server
- [ ] SPAT Normalizer (semáforos)
- [ ] Cache strategy (Redis TTL dinâmico)

### Fase 5: Frontend
- [ ] Setup React + MapLibre GL JS
- [ ] Clusterização de marcadores
- [ ] Interface de crowdsourcing

## 🛠️ Comandos Úteis

```bash
# Docker
npm run docker:up          # Subir containers
npm run docker:down        # Parar containers
npm run docker:logs        # Ver logs

# Desenvolvimento
npm run dev                # Hot reload
npm run build              # Build TypeScript
npm start                  # Produção

# Banco de dados
npm run db:init            # Executar schema SQL

# Formatação
npm run lint               # ESLint
npm run format             # Prettier
```

## 📊 Monitoramento e Logs

- **Logs estruturados**: JSON (produção) ou Pretty (desenvolvimento) via Pino
- **Health checks**: `/health` retorna status de PostgreSQL e Redis
- **Métricas**: [TODO] Integração com Prometheus/Grafana

## 🤝 Contribuindo

1. Criar branch a partir de `main`
2. Seguir convenções de código (ESLint + Prettier)
3. Testar localmente com Docker
4. Submeter Pull Request

## 📄 Licença

MIT

---

**Desenvolvido com 🌆 para cidades mais inteligentes e transparentes**

// Tipos de ativos urbanos
export type AssetType =
  | 'bus'
  | 'traffic_light'
  | 'camera'
  | 'air_quality'
  | 'weather_station'
  | 'parking'
  | 'bike_station';

// Estado de semáforos
export type TrafficLightState = 'red' | 'yellow' | 'green';

// Coordenadas geográficas
export interface Coordinates {
  lat: number;
  lng: number;
}

// Ativo urbano base
export interface UrbanAsset {
  id: string;
  assetType: AssetType;
  externalId?: string;
  name: string;
  description?: string;
  geometry: {
    type: 'Point';
    coordinates: [number, number]; // [lng, lat]
  };
  metadata: Record<string, any>;
  isActive: boolean;
  lastUpdate?: string;
  createdAt: string;
  updatedAt: string;
}

// Telemetria em tempo real
export interface RealtimeTelemetry {
  id: string;
  assetId: string;
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  speed?: number; // km/h
  heading?: number; // 0-360°
  accuracy?: number; // metros
  telemetryData: Record<string, any>;
  timestamp: string;
  receivedAt: string;
}

// Estado de semáforo
export interface TrafficLightStateData {
  id: string;
  assetId: string;
  phaseStates: Record<string, TrafficLightState>;
  isSimulated: boolean;
  cycleDuration?: number;
  phaseDurations?: Record<string, number>;
  syncTimestamp: string;
  expiresAt?: string;
}

// Stream de câmera
export interface CameraStream {
  id: string;
  assetId: string;
  streamUrl: string;
  streamType: 'hls' | 'rtsp' | 'mjpeg';
  requiredHeaders?: Record<string, string>;
  blurEnabled: boolean;
  blurFaces: boolean;
  blurPlates: boolean;
  lastCheck?: string;
  checkStatus?: 'online' | 'offline' | 'timeout';
  responseTimeMs?: number;
}

// Leitura de qualidade do ar
export interface AirQualityReading {
  id: string;
  assetId: string;
  aqi: number; // 0-500
  aqiCategory: 'Good' | 'Moderate' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';
  pm25?: number;
  pm10?: number;
  o3?: number;
  no2?: number;
  so2?: number;
  co?: number;
  measuredAt: string;
  createdAt: string;
}

// Reporte de cidadão
export interface UserReport {
  id: string;
  assetId?: string;
  reportType: 'error' | 'validation' | 'suggestion';
  description: string;
  geometry?: {
    type: 'Point';
    coordinates: [number, number];
  };
  status: 'pending' | 'verified' | 'rejected';
  userFingerprint?: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

// Resposta de API padrão
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// Health check
export interface HealthCheck {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  services: {
    database: 'up' | 'down';
    redis: 'up' | 'down';
  };
}

// Query de busca por proximidade
export interface ProximityQuery {
  lat: number;
  lng: number;
  radiusMeters?: number;
  assetType?: AssetType;
}

// Resultado de busca por proximidade
export interface ProximityResult extends UrbanAsset {
  distanceMeters: number;
}

// WebSocket message types
export type WSMessageType =
  | 'telemetry_update'
  | 'traffic_light_update'
  | 'air_quality_update'
  | 'camera_status'
  | 'user_report';

export interface WSMessage<T = any> {
  type: WSMessageType;
  data: T;
  timestamp: string;
}

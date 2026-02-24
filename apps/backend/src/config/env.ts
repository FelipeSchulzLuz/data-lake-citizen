import { config } from 'dotenv';
import { z } from 'zod';

// Carregar variáveis de ambiente
config();

// Schema de validação para variáveis de ambiente
const envSchema = z.object({
  // Node
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).pipe(z.number().positive()).default('3000'),
  
  // Database
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.string().transform(Number).default('5432'),
  DB_NAME: z.string().default('urban_platform'),
  DB_USER: z.string().default('urban_admin'),
  DB_PASSWORD: z.string(),
  
  // Redis
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().transform(Number).default('6379'),
  REDIS_PASSWORD: z.string(),
  
  // Cache TTL
  CACHE_TTL_TELEMETRY: z.string().transform(Number).default('1'),
  CACHE_TTL_AIR_QUALITY: z.string().transform(Number).default('3600'),
  CACHE_TTL_WEATHER: z.string().transform(Number).default('1800'),
  CACHE_TTL_STATIC: z.string().transform(Number).default('86400'),
  
  // API Keys
  MAPBOX_PUBLIC_TOKEN: z.string().optional(),
  AQICN_API_KEY: z.string().optional(),
  AQICN_BASE_URL: z.string().default('https://api.waqi.info'),
  GTFS_RT_URL: z.string().optional(),
  GTFS_RT_REFRESH_INTERVAL: z.string().transform(Number).default('10'),
  
  // API Config
  API_BASE_PATH: z.string().default('/api/v1'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  RATE_LIMIT_WINDOW_MS: z.string().transform(Number).default('60000'),
  RATE_LIMIT_MAX_REQUESTS: z.string().transform(Number).default('100'),
  
  // WebSocket
  WS_PORT: z.string().transform(Number).default('3001'),
  WS_HEARTBEAT_INTERVAL: z.string().transform(Number).default('30000'),
  WS_MAX_CONNECTIONS: z.string().transform(Number).default('1000'),
  
  // Privacy & Compliance
  ENABLE_VIDEO_BLURRING: z.string().transform(val => val === 'true').default('true'),
  BLUR_FACES: z.string().transform(val => val === 'true').default('true'),
  BLUR_PLATES: z.string().transform(val => val === 'true').default('true'),
  VIDEO_STORAGE_DISABLED: z.string().transform(val => val === 'true').default('true'),
  
  // Workers
  ENABLE_GTFS_WORKER: z.string().transform(val => val === 'true').default('true'),
  ENABLE_AQICN_WORKER: z.string().transform(val => val === 'true').default('true'),
  ENABLE_CAMERA_HEALTH_WORKER: z.string().transform(val => val === 'true').default('true'),
  
  WORKER_GTFS_INTERVAL: z.string().transform(Number).default('10000'),
  WORKER_AQICN_INTERVAL: z.string().transform(Number).default('600000'),
  WORKER_CAMERA_CHECK_INTERVAL: z.string().transform(Number).default('300000'),
  
  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  LOG_FORMAT: z.enum(['json', 'pretty']).default('json'),
  
  // Features
  ENABLE_CROWDSOURCE_REPORTS: z.string().transform(val => val === 'true').default('true'),
  ENABLE_MAP_MATCHING: z.string().transform(val => val === 'true').default('true'),
});

// Parse e validar
const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Erro na validação das variáveis de ambiente:');
  console.error(parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;

// Exportar configurações estruturadas
export const dbConfig = {
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  max: 20, // conexões no pool
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

export const redisConfig = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD,
  retryStrategy: (times: number) => Math.min(times * 50, 2000),
};

export const cacheTTL = {
  telemetry: env.CACHE_TTL_TELEMETRY,
  airQuality: env.CACHE_TTL_AIR_QUALITY,
  weather: env.CACHE_TTL_WEATHER,
  static: env.CACHE_TTL_STATIC,
};

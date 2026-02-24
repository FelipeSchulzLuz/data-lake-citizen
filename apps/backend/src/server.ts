import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import logger from './config/logger';
import db from './config/database';
import redis from './config/redis';

const app = express();

// ============================================
// MIDDLEWARES GLOBAIS
// ============================================

// Segurança
app.use(helmet());

// CORS
const corsOrigins = env.CORS_ORIGIN.split(',').map(o => o.trim());
app.use(cors({
  origin: corsOrigins,
  credentials: true,
}));

// Compressão
app.use(compression());

// Parser de JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX_REQUESTS,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Muitas requisições deste IP, tente novamente mais tarde.',
});
app.use(limiter);

// Logger de requisições
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration,
      ip: req.ip,
    }, 'HTTP Request');
  });
  
  next();
});

// ============================================
// HEALTH CHECK
// ============================================

app.get('/health', async (req: Request, res: Response) => {
  try {
    const [dbHealth, redisHealth] = await Promise.all([
      db.healthCheck(),
      redis.healthCheck(),
    ]);

    const isHealthy = dbHealth && redisHealth;

    res.status(isHealthy ? 200 : 503).json({
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: dbHealth ? 'up' : 'down',
        redis: redisHealth ? 'up' : 'down',
      },
    });
  } catch (error) {
    logger.error({ error }, 'Erro no health check');
    res.status(503).json({
      status: 'unhealthy',
      error: 'Erro ao verificar status dos serviços',
    });
  }
});

// ============================================
// ROTAS DA API
// ============================================

app.get(env.API_BASE_PATH, (req: Request, res: Response) => {
  res.json({
    name: 'Urban Platform API',
    version: '0.1.0',
    description: 'API Backend para plataforma de dados urbanos em tempo real',
    endpoints: {
      health: '/health',
      docs: `${env.API_BASE_PATH}/docs`,
      assets: `${env.API_BASE_PATH}/assets`,
      telemetry: `${env.API_BASE_PATH}/telemetry`,
      cameras: `${env.API_BASE_PATH}/cameras`,
      airQuality: `${env.API_BASE_PATH}/air-quality`,
    },
  });
});

// TODO: Implementar rotas específicas nas próximas fases
// app.use(`${env.API_BASE_PATH}/assets`, assetsRouter);
// app.use(`${env.API_BASE_PATH}/telemetry`, telemetryRouter);
// app.use(`${env.API_BASE_PATH}/cameras`, camerasRouter);
// app.use(`${env.API_BASE_PATH}/air-quality`, airQualityRouter);

// ============================================
// ERROR HANDLER
// ============================================

app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error({ err, url: req.url, method: req.method }, 'Erro não tratado');
  
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 404 Handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Rota não encontrada',
    path: req.url,
  });
});

// ============================================
// INICIALIZAÇÃO DO SERVIDOR
// ============================================

async function startServer() {
  try {
    // Conectar ao Redis
    await redis.connect();
    logger.info('✅ Redis conectado');

    // Testar conexão com PostgreSQL
    const dbOk = await db.healthCheck();
    if (!dbOk) {
      throw new Error('Falha na conexão com o PostgreSQL');
    }
    logger.info('✅ PostgreSQL conectado');

    // Iniciar servidor HTTP
    app.listen(env.PORT, () => {
      logger.info(`🚀 Servidor rodando em http://localhost:${env.PORT}`);
      logger.info(`📍 API Base: ${env.API_BASE_PATH}`);
      logger.info(`🌍 Ambiente: ${env.NODE_ENV}`);
    });

    // TODO: Iniciar WebSocket Server (Fase 4)
    // startWebSocketServer();

    // TODO: Iniciar Workers (Fase 2)
    // if (env.ENABLE_GTFS_WORKER) startGTFSWorker();
    // if (env.ENABLE_AQICN_WORKER) startAQICNWorker();
    // if (env.ENABLE_CAMERA_HEALTH_WORKER) startCameraHealthWorker();

  } catch (error) {
    logger.error({ error }, '❌ Falha ao iniciar servidor');
    process.exit(1);
  }
}

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

async function shutdown(signal: string) {
  logger.info(`Recebido sinal ${signal}, encerrando gracefully...`);
  
  try {
    await Promise.all([
      db.close(),
      redis.close(),
    ]);
    
    logger.info('✅ Shutdown completado');
    process.exit(0);
  } catch (error) {
    logger.error({ error }, '❌ Erro durante shutdown');
    process.exit(1);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Capturar exceções não tratadas
process.on('unhandledRejection', (reason, promise) => {
  logger.error({ reason, promise }, 'Unhandled Promise Rejection');
});

process.on('uncaughtException', (error) => {
  logger.error({ error }, 'Uncaught Exception');
  process.exit(1);
});

// Iniciar
startServer();

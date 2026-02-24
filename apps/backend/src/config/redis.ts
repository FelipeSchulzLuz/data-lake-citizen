import { createClient } from 'redis';
import { redisConfig } from './env';
import logger from './logger';

type RedisClient = ReturnType<typeof createClient>;

class RedisCache {
  private client: RedisClient;
  private isReady = false;

  constructor() {
    this.client = createClient({
      socket: {
        host: redisConfig.host,
        port: redisConfig.port,
      },
      password: redisConfig.password,
    });

    this.client.on('connect', () => {
      logger.info('Conectando ao Redis...');
    });

    this.client.on('ready', () => {
      this.isReady = true;
      logger.info('Redis pronto para uso');
    });

    this.client.on('error', (err) => {
      logger.error({ err }, 'Erro no Redis');
      this.isReady = false;
    });

    this.client.on('end', () => {
      this.isReady = false;
      logger.warn('Conexão com Redis encerrada');
    });
  }

  // Conectar
  async connect(): Promise<void> {
    if (!this.isReady) {
      await this.client.connect();
    }
  }

  // GET
  async get<T = string>(key: string): Promise<T | null> {
    try {
      const value = await this.client.get(key);
      if (!value) return null;
      
      // Tentar parsear JSON, senão retornar string
      try {
        return JSON.parse(value) as T;
      } catch {
        return value as T;
      }
    } catch (error) {
      logger.error({ error, key }, 'Erro ao fazer GET no Redis');
      return null;
    }
  }

  // SET com TTL
  async set(key: string, value: any, ttl?: number): Promise<boolean> {
    try {
      const serialized = typeof value === 'string' ? value : JSON.stringify(value);
      
      if (ttl) {
        await this.client.setEx(key, ttl, serialized);
      } else {
        await this.client.set(key, serialized);
      }
      
      return true;
    } catch (error) {
      logger.error({ error, key }, 'Erro ao fazer SET no Redis');
      return false;
    }
  }

  // DELETE
  async del(key: string): Promise<boolean> {
    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      logger.error({ error, key }, 'Erro ao fazer DEL no Redis');
      return false;
    }
  }

  // DELETE por padrão
  async delPattern(pattern: string): Promise<number> {
    try {
      const keys = await this.client.keys(pattern);
      if (keys.length === 0) return 0;
      
      await this.client.del(keys);
      return keys.length;
    } catch (error) {
      logger.error({ error, pattern }, 'Erro ao deletar por padrão no Redis');
      return 0;
    }
  }

  // EXISTS
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error({ error, key }, 'Erro ao verificar EXISTS no Redis');
      return false;
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const result = await this.client.ping();
      return result === 'PONG';
    } catch {
      return false;
    }
  }

  // Fechar conexão
  async close(): Promise<void> {
    await this.client.quit();
    logger.info('Conexão com Redis encerrada');
  }
}

export const redis = new RedisCache();
export default redis;

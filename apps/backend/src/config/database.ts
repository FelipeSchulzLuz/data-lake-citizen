import { Pool, PoolClient } from 'pg';
import { dbConfig } from './env';
import logger from './logger';

class Database {
  private pool: Pool;

  constructor() {
    this.pool = new Pool(dbConfig);

    // Eventos de monitoramento
    this.pool.on('connect', () => {
      logger.debug('Nova conexão estabelecida com o PostgreSQL');
    });

    this.pool.on('error', (err) => {
      logger.error({ err }, 'Erro inesperado no pool do PostgreSQL');
    });
  }

  // Executar query direta
  async query<T = any>(text: string, params?: any[]): Promise<T[]> {
    const start = Date.now();
    try {
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      logger.debug({ text, duration, rows: result.rowCount }, 'Query executada');
      return result.rows;
    } catch (error) {
      logger.error({ error, text, params }, 'Erro ao executar query');
      throw error;
    }
  }

  // Obter cliente para transações
  async getClient(): Promise<PoolClient> {
    return this.pool.connect();
  }

  // Executar dentro de transação
  async transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await this.getClient();
    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  // Health check
  async healthCheck(): Promise<boolean> {
    try {
      const result = await this.query('SELECT NOW() as time');
      return result.length > 0;
    } catch {
      return false;
    }
  }

  // Fechar pool (shutdown graceful)
  async close(): Promise<void> {
    await this.pool.end();
    logger.info('Pool de conexões PostgreSQL encerrado');
  }
}

export const db = new Database();
export default db;

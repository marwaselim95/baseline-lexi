import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

/**
 * PostgreSQL connection pool.
 * Configure via environment variables in .env:
 *   DATABASE_URL=postgresql://user:pass@host:5432/lexi_db
 * Or individual variables:
 *   PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD
 */
export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Fallback to individual env vars if DATABASE_URL is not set
  host:     process.env.PGHOST     || 'localhost',
  port:     parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE || 'lexi_db',
  user:     process.env.PGUSER     || 'postgres',
  password: process.env.PGPASSWORD || '',
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

pool.on('error', (err) => {
  console.error('Unexpected error on idle PostgreSQL client:', err);
  process.exit(-1);
});

export const query = <T = unknown>(
  text: string,
  params?: unknown[]
): Promise<import('pg').QueryResult<T>> => {
  return pool.query<T>(text, params);
};

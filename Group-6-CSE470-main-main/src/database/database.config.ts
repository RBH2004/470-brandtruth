import type { DataSourceOptions } from 'typeorm';
import { AuditLogSubscriber } from '../audit/audit.subscriber.js';
import { allEntities } from '../entities/index.js';

/**
 * One place that decides which database we talk to.
 *
 *   DB_TYPE=mysql   -> MySQL 8 (DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME)
 *   DB_TYPE=sqlite  -> a local SQLite file (SQLITE_PATH), the default, needs no server
 *
 * Both the Nest app (app.module.ts) and the seed script use this function,
 * so they always point at the same database.
 */
export function buildDataSourceOptions(): DataSourceOptions {
  const shared = {
    entities: allEntities,
    subscribers: [AuditLogSubscriber], // P8: audit rows cannot be updated or deleted
    // Creates/updates tables from the entity classes. Fine for a course project;
    // a production system would use migrations instead.
    synchronize: (process.env.DB_SYNCHRONIZE ?? 'true') === 'true',
    logging: process.env.DB_LOGGING === 'true',
  };

  if ((process.env.DB_TYPE ?? 'sqlite').toLowerCase() === 'mysql') {
    return {
      type: 'mysql',
      host: process.env.DB_HOST ?? '127.0.0.1',
      port: Number(process.env.DB_PORT ?? 3306),
      username: process.env.DB_USER ?? 'root',
      password: process.env.DB_PASSWORD ?? '',
      database: process.env.DB_NAME ?? 'brandtruth',
      charset: 'utf8mb4',
      ...shared,
    };
  }

  return {
    type: 'better-sqlite3',
    database: process.env.SQLITE_PATH ?? 'brandtruth.sqlite',
    ...shared,
  };
}

export function isMysql(): boolean {
  return (process.env.DB_TYPE ?? 'sqlite').toLowerCase() === 'mysql';
}

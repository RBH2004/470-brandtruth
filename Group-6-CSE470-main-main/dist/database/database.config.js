import { AuditLogSubscriber } from '../audit/audit.subscriber.js';
import { allEntities } from '../entities/index.js';
export function buildDataSourceOptions() {
    const shared = {
        entities: allEntities,
        subscribers: [AuditLogSubscriber],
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
export function isMysql() {
    return (process.env.DB_TYPE ?? 'sqlite').toLowerCase() === 'mysql';
}
//# sourceMappingURL=database.config.js.map
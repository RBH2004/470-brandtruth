import { existsSync } from 'node:fs';
if (existsSync('.env')) {
    process.loadEnvFile('.env');
}
//# sourceMappingURL=load-env.js.map
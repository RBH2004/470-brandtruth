import { existsSync } from 'node:fs';

/**
 * Loads variables from a `.env` file in the project root (if there is one)
 * before anything else reads process.env. Imported first by main.ts and seed.ts.
 * Uses Node's built-in loader, so no extra package is needed.
 */
if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

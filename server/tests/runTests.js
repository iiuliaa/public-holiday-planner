import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const serverDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: path.join(serverDir, '.env') });

const testDatabaseUrl = process.env.TEST_DATABASE_URL;

if (!testDatabaseUrl) {
    console.error('Error: TEST_DATABASE_URL is not set in server/.env');
    process.exit(1);
}

if (testDatabaseUrl === process.env.DATABASE_URL) {
    console.error('Error: TEST_DATABASE_URL must point to a separate database from DATABASE_URL');
    process.exit(1);
}

const testEnv = {
    ...process.env,
    NODE_ENV: 'test',
    DATABASE_URL: testDatabaseUrl,
};

console.log('Applying Prisma migrations to test database...');
const migrate = spawnSync('npx prisma migrate deploy', {
    cwd: serverDir,
    env: testEnv,
    stdio: 'inherit',
    shell: true,
});

if (migrate.status !== 0) {
    process.exit(migrate.status ?? 1);
}

console.log('Running API integration tests...');
const testRun = spawnSync(process.execPath, ['--test', 'tests/api.test.js'], {
    cwd: serverDir,
    env: testEnv,
    stdio: 'inherit',
});

process.exit(testRun.status ?? 1);
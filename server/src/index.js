import 'dotenv/config';
import { createApp } from './app.js';
import { prisma } from './db/prisma.js';

const PORT = Number(process.env.PORT) || 3001;
const app = createApp();

const server = app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});

function shutdown(signal) {
    console.log(`\nReceived ${signal}, shutting down...`);
    server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
    });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
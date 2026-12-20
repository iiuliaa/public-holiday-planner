import express from 'express';
import { prisma } from './db/prisma.js';
import { nagerDateAdapter } from './adapters/nagerDateAdapter.js';
import { createHolidaysRouter } from './routes/holidaysRoutes.js';
import { createPlansRouter } from './routes/plansRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp({ holidayProvider = nagerDateAdapter } = {}) {
    const app = express();

    app.use(express.json());

    app.get('/api/health', async (_req, res) => {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: 'ok', database: 'connected' });
    });

    app.use('/api', createHolidaysRouter(holidayProvider));
    app.use('/api/plans', createPlansRouter());

    app.use('/api', (_req, res) => {
        res.status(404).json({
            error: { message: 'API route not found' },
        });
    });

    app.use(errorHandler);

    return app;
}
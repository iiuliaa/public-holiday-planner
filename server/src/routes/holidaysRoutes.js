import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';

function formatHoliday(row) {
    return {
        id: row.id,
        countryCode: row.countryCode,
        year: row.year,
        date: row.date.toISOString().slice(0, 10),
        localName: row.localName,
        name: row.name,
        isGlobal: row.isGlobal,
        types: row.types,
    };
}

function parseHolidayQuery(query) {
    const countryCode = String(query.country || '').trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(countryCode)) {
        throw new HttpError(400, 'Query parameter "country" must be a 2-letter ISO code (e.g. RO)');
    }

    const rawYear = String(query.year || '').trim();
    if (!/^\d{4}$/.test(rawYear)) {
        throw new HttpError(400, 'Query parameter "year" must be a 4-digit year');
    }

    const year = Number(rawYear);
    if (year < 1975 || year > 2100) {
        throw new HttpError(400, 'Query parameter "year" must be between 1975 and 2100');
    }

    let refresh = false;
    if (query.refresh !== undefined) {
        if (query.refresh === 'true') {
            refresh = true;
        } else if (query.refresh === 'false') {
            refresh = false;
        } else {
            throw new HttpError(400, 'Query parameter "refresh" must be "true" or "false"');
        }
    }

    return { countryCode, year, refresh };
}

export function createHolidaysRouter(holidayProvider) {
    const router = Router();

    router.get('/countries', async (_req, res) => {
        const countries = await holidayProvider.fetchCountries();
        res.json({ countries });
    });

    router.get('/holidays', async (req, res) => {
        const { countryCode, year, refresh } = parseHolidayQuery(req.query);

        if (!refresh) {
            const cached = await prisma.publicHoliday.findMany({
                where: { countryCode, year },
                orderBy: [{ date: 'asc' }, { localName: 'asc' }],
            });

            if (cached.length > 0) {
                return res.json({
                    countryCode,
                    year,
                    source: 'cache',
                    count: cached.length,
                    holidays: cached.map(formatHoliday),
                });
            }
        }

        const fetched = await holidayProvider.fetchPublicHolidays(countryCode, year);

        const saved = await prisma.$transaction(async (tx) => {
            await tx.publicHoliday.deleteMany({
                where: { countryCode, year },
            });

            if (fetched.length > 0) {
                await tx.publicHoliday.createMany({
                    data: fetched.map((item) => ({
                        countryCode,
                        year,
                        date: new Date(`${item.date}T00:00:00.000Z`),
                        localName: item.localName,
                        name: item.name,
                        isGlobal: item.isGlobal,
                        types: item.types,
                    })),
                    skipDuplicates: true,
                });
            }

            return tx.publicHoliday.findMany({
                where: { countryCode, year },
                orderBy: [{ date: 'asc' }, { localName: 'asc' }],
            });
        });

        return res.json({
            countryCode,
            year,
            source: 'api',
            count: saved.length,
            holidays: saved.map(formatHoliday),
        });
    });

    return router;
}
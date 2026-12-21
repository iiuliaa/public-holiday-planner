import { describe, it, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { prisma } from '../src/db/prisma.js';
import { HttpError } from '../src/middleware/errorHandler.js';

const MOCK_COUNTRIES = [
    { countryCode: 'DE', name: 'Germany' },
    { countryCode: 'RO', name: 'Romania' },
];

const MOCK_RO_2026_HOLIDAYS = [
    {
        date: '2026-01-01',
        localName: 'Anul Nou',
        name: "New Year's Day",
        isGlobal: true,
        types: ['Public'],
    },
    {
        date: '2026-05-01',
        localName: 'Ziua Muncii',
        name: 'Labour Day',
        isGlobal: true,
        types: ['Public'],
    },
    {
        date: '2026-12-01',
        localName: 'Ziua Națională',
        name: 'National Day',
        isGlobal: true,
        types: ['Public'],
    },
];

let providerCalls = 0;
let shouldFailHolidays = false;

const mockHolidayProvider = {
    async fetchCountries() {
        return MOCK_COUNTRIES;
    },
    async fetchPublicHolidays(_countryCode, _year) {
        providerCalls += 1;
        if (shouldFailHolidays) {
            throw new HttpError(502, 'Mocked upstream provider failure');
        }
        return MOCK_RO_2026_HOLIDAYS;
    },
};

const app = createApp({ holidayProvider: mockHolidayProvider });

beforeEach(async () => {
    providerCalls = 0;
    shouldFailHolidays = false;

    await prisma.leaveDay.deleteMany();
    await prisma.plan.deleteMany();
    await prisma.publicHoliday.deleteMany();
});

after(async () => {
    await prisma.$disconnect();
});

describe('Health & Fallback API', () => {
    it('GET /api/health confirms Express and PostgreSQL connectivity', async () => {
        const res = await request(app).get('/api/health');

        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { status: 'ok', database: 'connected' });
    });

    it('returns 404 JSON for unknown /api routes', async () => {
        const res = await request(app).get('/api/does-not-exist');

        assert.equal(res.status, 404);
        assert.equal(res.body.error.message, 'API route not found');
    });
});

describe('Countries & Public Holidays Cache', () => {
    it('GET /api/countries returns normalized countries', async () => {
        const res = await request(app).get('/api/countries');

        assert.equal(res.status, 200);
        assert.equal(res.body.countries.length, 2);
        assert.equal(res.body.countries[1].countryCode, 'RO');
    });

    it('caches holidays in PostgreSQL on first call and serves from cache on second call', async () => {
        const first = await request(app).get('/api/holidays?country=ro&year=2026');
        assert.equal(first.status, 200);
        assert.equal(first.body.source, 'api');
        assert.equal(first.body.count, 3);
        assert.equal(providerCalls, 1);

        const second = await request(app).get('/api/holidays?country=RO&year=2026');
        assert.equal(second.status, 200);
        assert.equal(second.body.source, 'cache');
        assert.equal(second.body.count, 3);
        assert.equal(providerCalls, 1);

        const refreshed = await request(app).get('/api/holidays?country=RO&year=2026&refresh=true');
        assert.equal(refreshed.status, 200);
        assert.equal(refreshed.body.source, 'api');
        assert.equal(providerCalls, 2);
    });

    it('preserves existing cache when upstream fails on refresh=true (502)', async () => {
        await request(app).get('/api/holidays?country=RO&year=2026');
        shouldFailHolidays = true;

        const failed = await request(app).get('/api/holidays?country=RO&year=2026&refresh=true');
        assert.equal(failed.status, 502);

        const cached = await request(app).get('/api/holidays?country=RO&year=2026');
        assert.equal(cached.status, 200);
        assert.equal(cached.body.source, 'cache');
        assert.equal(cached.body.count, 3);
    });

    it('validates country and year query parameters (400)', async () => {
        const badCountry = await request(app).get('/api/holidays?country=123&year=2026');
        assert.equal(badCountry.status, 400);

        const badYear = await request(app).get('/api/holidays?country=RO&year=1800');
        assert.equal(badYear.status, 400);
    });
});

describe('Plans CRUD, Filtering & Pagination', () => {
    it('supports create, read, update, delete and rejects duplicates (409)', async () => {
        const created = await request(app)
            .post('/api/plans')
            .send({
                title: 'Romania 2026',
                countryCode: 'ro',
                year: 2026,
                notes: 'Initial notes',
            });

        assert.equal(created.status, 201);
        assert.equal(created.body.plan.countryCode, 'RO');
        const planId = created.body.plan.id;

        const duplicate = await request(app)
            .post('/api/plans')
            .send({
                title: 'Romania 2026',
                countryCode: 'RO',
                year: 2026,
            });
        assert.equal(duplicate.status, 409);

        const fetched = await request(app).get(`/api/plans/${planId}`);
        assert.equal(fetched.status, 200);
        assert.equal(fetched.body.plan.title, 'Romania 2026');
        assert.deepEqual(fetched.body.plan.leaveDays, []);

        const updated = await request(app)
            .patch(`/api/plans/${planId}`)
            .send({ title: 'Romania 2026 Updated', notes: 'Summer focus' });
        assert.equal(updated.status, 200);
        assert.equal(updated.body.plan.title, 'Romania 2026 Updated');
        assert.equal(updated.body.plan.notes, 'Summer focus');

        const deleted = await request(app).delete(`/api/plans/${planId}`);
        assert.equal(deleted.status, 204);

        const afterDelete = await request(app).get(`/api/plans/${planId}`);
        assert.equal(afterDelete.status, 404);
    });

    it('supports filtering, sorting, and pagination on GET /api/plans', async () => {
        await request(app).post('/api/plans').send({ title: 'Alpha RO', countryCode: 'RO', year: 2026 });
        await request(app).post('/api/plans').send({ title: 'Beta DE', countryCode: 'DE', year: 2026 });
        await request(app).post('/api/plans').send({ title: 'Gamma RO', countryCode: 'RO', year: 2027 });

        const filtered = await request(app).get('/api/plans?country=RO&sortBy=title&sortOrder=asc');
        assert.equal(filtered.status, 200);
        assert.equal(filtered.body.plans.length, 2);
        assert.equal(filtered.body.plans[0].title, 'Alpha RO');
        assert.equal(filtered.body.plans[1].title, 'Gamma RO');

        const paginated = await request(app).get('/api/plans?page=1&limit=2');
        assert.equal(paginated.status, 200);
        assert.equal(paginated.body.plans.length, 2);
        assert.equal(paginated.body.pagination.total, 3);
        assert.equal(paginated.body.pagination.totalPages, 2);
    });

    it('rejects invalid plan IDs and empty PATCH payloads (400)', async () => {
        const badId = await request(app).get('/api/plans/abc');
        assert.equal(badId.status, 400);

        const created = await request(app)
            .post('/api/plans')
            .send({ title: 'Test Plan', countryCode: 'RO', year: 2026 });

        const emptyPatch = await request(app)
            .patch(`/api/plans/${created.body.plan.id}`)
            .send({});
        assert.equal(emptyPatch.status, 400);
    });
});

describe('Leave Days CRUD, Validation & Cascade Delete', () => {
    it('supports leave days CRUD, filtering, year/date validation, and cascade delete', async () => {
        const planRes = await request(app)
            .post('/api/plans')
            .send({ title: 'Romania 2026', countryCode: 'RO', year: 2026 });
        const planId = planRes.body.plan.id;

        // Create two leave days
        const day1 = await request(app)
            .post(`/api/plans/${planId}/leave-days`)
            .send({ date: '2026-04-30', note: 'Bridge day before Labour Day' });
        assert.equal(day1.status, 201);
        assert.equal(day1.body.leaveDay.date, '2026-04-30');

        const day2 = await request(app)
            .post(`/api/plans/${planId}/leave-days`)
            .send({ date: '2026-12-02', note: 'Winter trip' });
        assert.equal(day2.status, 201);

        // Reject duplicate date in the same plan (409)
        const duplicateDay = await request(app)
            .post(`/api/plans/${planId}/leave-days`)
            .send({ date: '2026-04-30', note: 'Duplicate' });
        assert.equal(duplicateDay.status, 409);

        // Reject date from wrong year or invalid calendar date (400)
        const wrongYear = await request(app)
            .post(`/api/plans/${planId}/leave-days`)
            .send({ date: '2025-04-30', note: 'Wrong year' });
        assert.equal(wrongYear.status, 400);

        const invalidDate = await request(app)
            .post(`/api/plans/${planId}/leave-days`)
            .send({ date: '2026-02-30', note: 'Impossible date' });
        assert.equal(invalidDate.status, 400);

        // Filter by month and search
        const aprilOnly = await request(app).get(`/api/plans/${planId}/leave-days?month=4`);
        assert.equal(aprilOnly.status, 200);
        assert.equal(aprilOnly.body.count, 1);
        assert.equal(aprilOnly.body.leaveDays[0].date, '2026-04-30');

        // Update leave day
        const updatedDay = await request(app)
            .patch(`/api/plans/${planId}/leave-days/${day1.body.leaveDay.id}`)
            .send({ note: 'Updated bridge note' });
        assert.equal(updatedDay.status, 200);
        assert.equal(updatedDay.body.leaveDay.note, 'Updated bridge note');

        // Delete one leave day
        const deletedDay = await request(app)
            .delete(`/api/plans/${planId}/leave-days/${day1.body.leaveDay.id}`);
        assert.equal(deletedDay.status, 204);

        // Deleting the parent plan cascades and removes remaining leave days
        const deletePlan = await request(app).delete(`/api/plans/${planId}`);
        assert.equal(deletePlan.status, 204);

        const remainingInDb = await prisma.leaveDay.count({ where: { planId } });
        assert.equal(remainingInDb, 0);
    });
});
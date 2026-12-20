import { Router } from 'express';
import { prisma } from '../db/prisma.js';
import { HttpError } from '../middleware/errorHandler.js';
import {
    parseCountryCode,
    parseIsoDate,
    parseLeaveNote,
    parsePlanNotes,
    parsePositiveInt,
    parseTitle,
    parseYear,
} from '../utils/validators.js';

const ALLOWED_SORT_FIELDS = new Set(['createdAt', 'updatedAt', 'year', 'title']);

function formatLeaveDay(row) {
    return {
        id: row.id,
        planId: row.planId,
        date: row.date.toISOString().slice(0, 10),
        note: row.note,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };
}

function formatPlan(row) {
    const result = {
        id: row.id,
        title: row.title,
        countryCode: row.countryCode,
        year: row.year,
        notes: row.notes,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
    };

    if (row._count) {
        result.leaveDayCount = row._count.leaveDays;
    }

    if (Array.isArray(row.leaveDays)) {
        result.leaveDays = row.leaveDays.map(formatLeaveDay);
    }

    return result;
}

export function createPlansRouter() {
    const router = Router();

    // GET /api/plans — filtrare, sortare și paginare
    router.get('/', async (req, res) => {
        const where = {};

        if (req.query.country !== undefined && req.query.country !== '') {
            where.countryCode = parseCountryCode(req.query.country, 'country');
        }

        if (req.query.year !== undefined && req.query.year !== '') {
            where.year = parseYear(req.query.year, 'year');
        }

        if (typeof req.query.search === 'string' && req.query.search.trim() !== '') {
            const search = req.query.search.trim();
            where.OR = [
                { title: { contains: search, mode: 'insensitive' } },
                { notes: { contains: search, mode: 'insensitive' } },
            ];
        }

        const sortBy = String(req.query.sortBy || 'createdAt');
        if (!ALLOWED_SORT_FIELDS.has(sortBy)) {
            throw new HttpError(400, 'Query parameter "sortBy" must be one of: createdAt, updatedAt, year, title');
        }

        const sortOrder = String(req.query.sortOrder || 'desc').toLowerCase();
        if (sortOrder !== 'asc' && sortOrder !== 'desc') {
            throw new HttpError(400, 'Query parameter "sortOrder" must be "asc" or "desc"');
        }

        const page = req.query.page !== undefined ? parsePositiveInt(req.query.page, 'page') : 1;
        const limit = req.query.limit !== undefined ? parsePositiveInt(req.query.limit, 'limit') : 20;
        if (limit > 100) {
            throw new HttpError(400, 'Query parameter "limit" must be at most 100');
        }

        const skip = (page - 1) * limit;

        const [total, plans] = await Promise.all([
            prisma.plan.count({ where }),
            prisma.plan.findMany({
                where,
                orderBy: [{ [sortBy]: sortOrder }, { id: 'asc' }],
                skip,
                take: limit,
                include: {
                    _count: { select: { leaveDays: true } },
                },
            }),
        ]);

        res.json({
            plans: plans.map(formatPlan),
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    });

    // POST /api/plans — creează un plan nou
    router.post('/', async (req, res) => {
        const body = req.body ?? {};
        const title = parseTitle(body.title);
        const countryCode = parseCountryCode(body.countryCode);
        const year = parseYear(body.year);
        const notes = parsePlanNotes(body.notes) ?? null;

        const plan = await prisma.plan.create({
            data: { title, countryCode, year, notes },
            include: {
                _count: { select: { leaveDays: true } },
            },
        });

        res.status(201).json({ plan: formatPlan(plan) });
    });

    // GET /api/plans/:planId — detalii plan + zilele lui de concediu
    router.get('/:planId', async (req, res) => {
        const planId = parsePositiveInt(req.params.planId, 'planId');

        const plan = await prisma.plan.findUnique({
            where: { id: planId },
            include: {
                leaveDays: {
                    orderBy: { date: 'asc' },
                },
            },
        });

        if (!plan) {
            throw new HttpError(404, 'Plan not found');
        }

        res.json({ plan: formatPlan(plan) });
    });

    // PATCH /api/plans/:planId — actualizează titlul și/sau notițele planului
    router.patch('/:planId', async (req, res) => {
        const planId = parsePositiveInt(req.params.planId, 'planId');
        const body = req.body ?? {};
        const data = {};

        if (body.title !== undefined) {
            data.title = parseTitle(body.title);
        }

        if (body.notes !== undefined) {
            data.notes = parsePlanNotes(body.notes);
        }

        if (Object.keys(data).length === 0) {
            throw new HttpError(400, 'Provide at least one field to update: title or notes');
        }

        const updated = await prisma.plan.update({
            where: { id: planId },
            data,
            include: {
                _count: { select: { leaveDays: true } },
            },
        });

        res.json({ plan: formatPlan(updated) });
    });

    // DELETE /api/plans/:planId — șterge planul (și zilele lui de concediu în cascadă)
    router.delete('/:planId', async (req, res) => {
        const planId = parsePositiveInt(req.params.planId, 'planId');

        const deleted = await prisma.plan.deleteMany({
            where: { id: planId },
        });

        if (deleted.count === 0) {
            throw new HttpError(404, 'Plan not found');
        }

        res.status(204).send();
    });

    // GET /api/plans/:planId/leave-days — listează zilele de concediu ale planului
    router.get('/:planId/leave-days', async (req, res) => {
        const planId = parsePositiveInt(req.params.planId, 'planId');

        const plan = await prisma.plan.findUnique({
            where: { id: planId },
            select: { id: true, year: true },
        });

        if (!plan) {
            throw new HttpError(404, 'Plan not found');
        }

        const where = { planId };

        if (req.query.month !== undefined && req.query.month !== '') {
            const month = parsePositiveInt(req.query.month, 'month');
            if (month < 1 || month > 12) {
                throw new HttpError(400, 'Query parameter "month" must be between 1 and 12');
            }

            where.date = {
                gte: new Date(Date.UTC(plan.year, month - 1, 1)),
                lt: new Date(Date.UTC(plan.year, month, 1)),
            };
        }

        if (typeof req.query.search === 'string' && req.query.search.trim() !== '') {
            where.note = {
                contains: req.query.search.trim(),
                mode: 'insensitive',
            };
        }

        const leaveDays = await prisma.leaveDay.findMany({
            where,
            orderBy: { date: 'asc' },
        });

        res.json({
            planId,
            count: leaveDays.length,
            leaveDays: leaveDays.map(formatLeaveDay),
        });
    });

    // POST /api/plans/:planId/leave-days — adaugă o zi de concediu în plan
    router.post('/:planId/leave-days', async (req, res) => {
        const planId = parsePositiveInt(req.params.planId, 'planId');
        const body = req.body ?? {};

        const plan = await prisma.plan.findUnique({
            where: { id: planId },
            select: { id: true, year: true },
        });

        if (!plan) {
            throw new HttpError(404, 'Plan not found');
        }

        const parsedDate = parseIsoDate(body.date, 'date');
        if (parsedDate.year !== plan.year) {
            throw new HttpError(400, `Leave date must belong to plan year ${plan.year}`);
        }

        const note = parseLeaveNote(body.note);

        const leaveDay = await prisma.leaveDay.create({
            data: {
                planId,
                date: parsedDate.date,
                note,
            },
        });

        res.status(201).json({ leaveDay: formatLeaveDay(leaveDay) });
    });

    // PATCH /api/plans/:planId/leave-days/:leaveDayId — modifică data și/sau nota unei zile
    router.patch('/:planId/leave-days/:leaveDayId', async (req, res) => {
        const planId = parsePositiveInt(req.params.planId, 'planId');
        const leaveDayId = parsePositiveInt(req.params.leaveDayId, 'leaveDayId');
        const body = req.body ?? {};

        const existing = await prisma.leaveDay.findFirst({
            where: { id: leaveDayId, planId },
            include: { plan: { select: { year: true } } },
        });

        if (!existing) {
            throw new HttpError(404, 'Leave day not found for this plan');
        }

        const data = {};

        if (body.date !== undefined) {
            const parsedDate = parseIsoDate(body.date, 'date');
            if (parsedDate.year !== existing.plan.year) {
                throw new HttpError(400, `Leave date must belong to plan year ${existing.plan.year}`);
            }
            data.date = parsedDate.date;
        }

        if (body.note !== undefined) {
            data.note = parseLeaveNote(body.note);
        }

        if (Object.keys(data).length === 0) {
            throw new HttpError(400, 'Provide at least one field to update: date or note');
        }

        const updated = await prisma.leaveDay.update({
            where: { id: leaveDayId },
            data,
        });

        res.json({ leaveDay: formatLeaveDay(updated) });
    });

    // DELETE /api/plans/:planId/leave-days/:leaveDayId — șterge o zi de concediu
    router.delete('/:planId/leave-days/:leaveDayId', async (req, res) => {
        const planId = parsePositiveInt(req.params.planId, 'planId');
        const leaveDayId = parsePositiveInt(req.params.leaveDayId, 'leaveDayId');

        const deleted = await prisma.leaveDay.deleteMany({
            where: { id: leaveDayId, planId },
        });

        if (deleted.count === 0) {
            throw new HttpError(404, 'Leave day not found for this plan');
        }

        res.status(204).send();
    });

    return router;
}
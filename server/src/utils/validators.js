import { HttpError } from '../middleware/errorHandler.js';

export function parsePositiveInt(value, fieldName = 'id') {
    const raw = String(value ?? '').trim();
    if (!/^[1-9]\d*$/.test(raw)) {
        throw new HttpError(400, `Parameter "${fieldName}" must be a positive integer`);
    }

    const parsed = Number(raw);
    if (!Number.isSafeInteger(parsed)) {
        throw new HttpError(400, `Parameter "${fieldName}" is out of range`);
    }

    return parsed;
}

export function parseCountryCode(value, fieldName = 'countryCode') {
    if (typeof value !== 'string') {
        throw new HttpError(400, `Field "${fieldName}" must be a 2-letter ISO code (e.g. RO)`);
    }

    const code = value.trim().toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) {
        throw new HttpError(400, `Field "${fieldName}" must be a 2-letter ISO code (e.g. RO)`);
    }

    return code;
}

export function parseYear(value, fieldName = 'year') {
    const raw = String(value ?? '').trim();
    if (!/^\d{4}$/.test(raw)) {
        throw new HttpError(400, `Field "${fieldName}" must be a 4-digit year`);
    }

    const year = Number(raw);
    if (year < 1975 || year > 2100) {
        throw new HttpError(400, `Field "${fieldName}" must be between 1975 and 2100`);
    }

    return year;
}

export function parseTitle(value) {
    if (typeof value !== 'string') {
        throw new HttpError(400, 'Field "title" is required and must be a string');
    }

    const title = value.trim();
    if (title.length < 1 || title.length > 120) {
        throw new HttpError(400, 'Field "title" must be between 1 and 120 characters');
    }

    return title;
}

export function parsePlanNotes(value) {
    if (value === undefined) {
        return undefined;
    }

    if (value === null) {
        return null;
    }

    if (typeof value !== 'string') {
        throw new HttpError(400, 'Field "notes" must be a string or null');
    }

    const trimmed = value.trim();
    if (trimmed.length > 1000) {
        throw new HttpError(400, 'Field "notes" must be at most 1000 characters');
    }

    return trimmed.length === 0 ? null : trimmed;
}

export function parseLeaveNote(value) {
    if (value === undefined || value === null) {
        return '';
    }

    if (typeof value !== 'string') {
        throw new HttpError(400, 'Field "note" must be a string');
    }

    const trimmed = value.trim();
    if (trimmed.length > 200) {
        throw new HttpError(400, 'Field "note" must be at most 200 characters');
    }

    return trimmed;
}

export function parseIsoDate(value, fieldName = 'date') {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
        throw new HttpError(400, `Field "${fieldName}" must use YYYY-MM-DD format`);
    }

    const iso = value.trim();
    const [year, month, day] = iso.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    if (
        Number.isNaN(date.getTime()) ||
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        throw new HttpError(400, `Field "${fieldName}" is not a valid calendar date`);
    }

    return { iso, date, year, month, day };
}
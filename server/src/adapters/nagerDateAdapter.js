import { HttpError } from '../middleware/errorHandler.js';

const NAGER_BASE_URL = 'https://date.nager.at/api/v3';
const REQUEST_TIMEOUT_MS = 8000;

async function fetchFromNager(path, { allowNotFound = false } = {}) {
    let response;

    try {
        response = await fetch(`${NAGER_BASE_URL}${path}`, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });
    } catch {
        throw new HttpError(502, 'Could not reach Nager.Date holiday provider');
    }

    if (response.status === 204) {
        return [];
    }

    if (allowNotFound && response.status === 404) {
        throw new HttpError(404, 'Country or year is not supported by the holiday provider');
    }

    if (!response.ok) {
        throw new HttpError(502, `Holiday provider returned status ${response.status}`);
    }

    try {
        return await response.json();
    } catch {
        throw new HttpError(502, 'Invalid response received from holiday provider');
    }
}

export const nagerDateAdapter = {
    async fetchCountries() {
        const data = await fetchFromNager('/AvailableCountries');

        if (!Array.isArray(data)) {
            throw new HttpError(502, 'Unexpected countries format from holiday provider');
        }

        return data
            .filter((item) => item?.countryCode && item?.name)
            .map((item) => ({
                countryCode: String(item.countryCode).trim().toUpperCase(),
                name: String(item.name).trim(),
            }))
            .sort((a, b) => a.name.localeCompare(b.name));
    },

    async fetchPublicHolidays(countryCode, year) {
        const data = await fetchFromNager(`/PublicHolidays/${year}/${countryCode}`, {
            allowNotFound: true,
        });

        if (!Array.isArray(data)) {
            throw new HttpError(502, 'Unexpected holidays format from holiday provider');
        }

        const uniqueHolidays = new Map();

        for (const item of data) {
            if (!item?.date || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) {
                continue;
            }

            const localName = String(item.localName || item.name || '').trim();
            const name = String(item.name || item.localName || '').trim();
            if (!localName || !name) {
                continue;
            }

            const key = `${item.date}::${localName}`;
            if (!uniqueHolidays.has(key)) {
                uniqueHolidays.set(key, {
                    date: item.date,
                    localName: localName.slice(0, 160),
                    name: name.slice(0, 160),
                    isGlobal: Boolean(item.global ?? true),
                    types: Array.isArray(item.types) ? item.types.map(String) : [],
                });
            }
        }

        return Array.from(uniqueHolidays.values());
    },
};
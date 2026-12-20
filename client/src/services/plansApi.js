import { apiRequest } from './apiClient';

export async function fetchPlans(params = {}, signal) {
    const searchParams = new URLSearchParams();

    if (params.country) searchParams.set('country', params.country);
    if (params.year) searchParams.set('year', String(params.year));
    if (params.search) searchParams.set('search', params.search);
    if (params.sortBy) searchParams.set('sortBy', params.sortBy);
    if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.limit) searchParams.set('limit', String(params.limit));

    const query = searchParams.toString();
    const url = query ? `/api/plans?${query}` : '/api/plans';

    return apiRequest(url, { signal });
}

export async function fetchPlanById(planId, signal) {
    const data = await apiRequest(`/api/plans/${planId}`, { signal });
    return data.plan;
}

export async function createPlan({ title, countryCode, year, notes = null }) {
    const data = await apiRequest('/api/plans', {
        method: 'POST',
        body: { title, countryCode, year, notes },
    });
    return data.plan;
}

export async function updatePlan(planId, { title, notes }) {
    const payload = {};
    if (title !== undefined) payload.title = title;
    if (notes !== undefined) payload.notes = notes;

    const data = await apiRequest(`/api/plans/${planId}`, {
        method: 'PATCH',
        body: payload,
    });
    return data.plan;
}

export async function deletePlan(planId) {
    await apiRequest(`/api/plans/${planId}`, {
        method: 'DELETE',
    });
}

export async function createLeaveDay(planId, { date, note = '' }) {
    const data = await apiRequest(`/api/plans/${planId}/leave-days`, {
        method: 'POST',
        body: { date, note },
    });
    return data.leaveDay;
}

export async function updateLeaveDay(planId, leaveDayId, { date, note }) {
    const payload = {};
    if (date !== undefined) payload.date = date;
    if (note !== undefined) payload.note = note;

    const data = await apiRequest(
        `/api/plans/${planId}/leave-days/${leaveDayId}`,
        {
            method: 'PATCH',
            body: payload,
        }
    );
    return data.leaveDay;
}

export async function deleteLeaveDay(planId, leaveDayId) {
    await apiRequest(`/api/plans/${planId}/leave-days/${leaveDayId}`, {
        method: 'DELETE',
    });
}
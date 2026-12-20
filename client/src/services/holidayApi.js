import { apiRequest } from './apiClient';

export async function fetchAvailableCountries(signal) {
  const data = await apiRequest('/api/countries', { signal });
  return data.countries || [];
}

export async function fetchPublicHolidays(
  year,
  countryCode,
  signal,
  { refresh = false } = {}
) {
  const params = new URLSearchParams({
    country: countryCode,
    year: String(year),
  });

  if (refresh) {
    params.set('refresh', 'true');
  }

  const data = await apiRequest(`/api/holidays?${params.toString()}`, {
    signal,
  });

  return (data.holidays || []).map((holiday) => ({
    ...holiday,
    global: holiday.isGlobal,
  }));
}
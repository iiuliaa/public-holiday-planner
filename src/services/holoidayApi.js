const BASE_URL = 'https://date.nager.at/api/v3';

export async function fetchAvailableCountries(signal) {
  const response = await fetch(`${BASE_URL}/AvailableCountries`, { signal });

  if (!response.ok) {
    throw new Error(`Failed to load countries (status ${response.status})`);
  }

  const data = await response.json();
  return data.sort((a, b) => a.name.localeCompare(b.name));
}

export async function fetchPublicHolidays(year, countryCode, signal) {
  const response = await fetch(
    `${BASE_URL}/PublicHolidays/${year}/${countryCode}`,
    { signal }
  );

  if (response.status === 204) {
    return [];
  }

  if (!response.ok) {
    throw new Error(`Failed to load holidays (status ${response.status})`);
  }

  return response.json();
}
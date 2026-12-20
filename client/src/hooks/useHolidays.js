import { useState, useEffect, useCallback } from 'react';
import { fetchPublicHolidays } from '../services/holidayApi';

export function useHolidays(year, countryCode) {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reloadIndex, setReloadIndex] = useState(0);

  const retry = useCallback(() => {
    setReloadIndex((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!year || !countryCode) return;

    const controller = new AbortController();

    async function loadHolidays() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchPublicHolidays(year, countryCode, controller.signal);
        setHolidays(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Could not load public holidays.');
        setHolidays([]);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadHolidays();

    return () => controller.abort();
  }, [year, countryCode, reloadIndex]);

  return { holidays, loading, error, retry };
}
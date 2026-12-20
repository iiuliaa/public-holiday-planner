import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { fetchAvailableCountries } from '../services/holidayApi';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useHolidays } from '../hooks/useHolidays';

const PlannerContext = createContext(null);

export function PlannerProvider({ children }) {
  const [countryCode, setCountryCode] = useLocalStorage('holiday_planner_country', 'RO');
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [leaveDays, setLeaveDays] = useLocalStorage('holiday_planner_leave_days', []);

  const [countries, setCountries] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCountries() {
      setCountriesLoading(true);
      setCountriesError(null);

      try {
        const data = await fetchAvailableCountries(controller.signal);
        setCountries(data);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setCountriesError(err.message || 'Could not load countries.');
      } finally {
        if (!controller.signal.aborted) {
          setCountriesLoading(false);
        }
      }
    }

    loadCountries();
    return () => controller.abort();
  }, []);

  const {
    holidays,
    loading: holidaysLoading,
    error: holidaysError,
    retry: retryHolidays,
  } = useHolidays(year, countryCode);

  const addLeaveDay = useCallback(
    ({ date, note = '' }) => {
      const newEntry = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        date,
        note: note.trim(),
      };

      setLeaveDays((prev) =>
        [...prev, newEntry].sort((a, b) => a.date.localeCompare(b.date))
      );
    },
    [setLeaveDays]
  );

  const removeLeaveDay = useCallback(
    (id) => {
      setLeaveDays((prev) => prev.filter((item) => item.id !== id));
    },
    [setLeaveDays]
  );

  const value = useMemo(
    () => ({
      countryCode,
      setCountryCode,
      year,
      setYear,
      countries,
      countriesLoading,
      countriesError,
      holidays,
      holidaysLoading,
      holidaysError,
      retryHolidays,
      leaveDays,
      addLeaveDay,
      removeLeaveDay,
    }),
    [
      countryCode,
      setCountryCode,
      year,
      countries,
      countriesLoading,
      countriesError,
      holidays,
      holidaysLoading,
      holidaysError,
      retryHolidays,
      leaveDays,
      addLeaveDay,
      removeLeaveDay,
    ]
  );

  return (
    <PlannerContext.Provider value={value}>
      {children}
    </PlannerContext.Provider>
  );
}

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within a PlannerProvider');
  }
  return context;
}
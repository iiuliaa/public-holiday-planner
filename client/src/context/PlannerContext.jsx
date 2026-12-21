import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { fetchAvailableCountries } from '../services/holidayApi';
import {
  fetchPlans,
  fetchPlanById,
  createPlan as createPlanApi,
  updatePlan as updatePlanApi,
  deletePlan as deletePlanApi,
  createLeaveDay as createLeaveDayApi,
  updateLeaveDay as updateLeaveDayApi,
  deleteLeaveDay as deleteLeaveDayApi,
} from '../services/plansApi';
import { useHolidays } from '../hooks/useHolidays';

const PlannerContext = createContext(null);

export function PlannerProvider({ children }) {
  const [countryCode, setCountryCodeState] = useState('RO');
  const [year, setYearState] = useState(() => new Date().getFullYear());

  const [countries, setCountries] = useState([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState(null);

  const [plans, setPlans] = useState([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState(null);
  const [activePlanId, setActivePlanId] = useState(null);

  const [leaveDays, setLeaveDays] = useState([]);
  const [leaveDaysLoading, setLeaveDaysLoading] = useState(false);
  const [leaveDaysError, setLeaveDaysError] = useState(null);
  const [saving, setSaving] = useState(false);

  // 1. Încarcă lista de țări din /api/countries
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

  // 2. Încarcă planurile salvate din /api/plans
  const refreshPlans = useCallback(async (signal) => {
    setPlansLoading(true);
    setPlansError(null);

    try {
      const data = await fetchPlans({ limit: 100 }, signal);
      const loadedPlans = data.plans || [];
      setPlans(loadedPlans);
      return loadedPlans;
    } catch (err) {
      if (err.name === 'AbortError') return null;
      setPlansError(err.message || 'Could not load holiday plans.');
      return null;
    } finally {
      if (!signal?.aborted) {
        setPlansLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function initPlans() {
      const loadedPlans = await refreshPlans(controller.signal);
      if (!loadedPlans || controller.signal.aborted) return;

      if (loadedPlans.length > 0) {
        const currentYear = new Date().getFullYear();
        const preferred =
          loadedPlans.find(
            (p) => p.countryCode === 'RO' && p.year === currentYear
          ) || loadedPlans[0];

        setActivePlanId(preferred.id);
        setCountryCodeState(preferred.countryCode);
        setYearState(preferred.year);
      }
    }

    initPlans();
    return () => controller.abort();
  }, [refreshPlans]);

  // 3. Încarcă zilele de concediu pentru planul activ
  useEffect(() => {
    if (!activePlanId) {
      return undefined;
    }

    const controller = new AbortController();

    async function loadActivePlan() {
      setLeaveDaysLoading(true);
      setLeaveDaysError(null);

      try {
        const plan = await fetchPlanById(activePlanId, controller.signal);
        setLeaveDays(plan.leaveDays || []);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setLeaveDaysError(err.message || 'Could not load leave days.');
      } finally {
        if (!controller.signal.aborted) {
          setLeaveDaysLoading(false);
        }
      }
    }

    loadActivePlan();
    return () => controller.abort();
  }, [activePlanId]);

  const {
    holidays,
    loading: holidaysLoading,
    error: holidaysError,
    retry: retryHolidays,
  } = useHolidays(year, countryCode);

  const activePlan = useMemo(
    () => plans.find((p) => p.id === activePlanId) || null,
    [plans, activePlanId]
  );

  const selectPlan = useCallback(
    (planId) => {
      const selected = plans.find((p) => p.id === Number(planId));
      if (!selected) {
        setActivePlanId(null);
        setLeaveDays([]);
        setLeaveDaysLoading(false);
        setLeaveDaysError(null);
        return;
      }

      setActivePlanId(selected.id);
      setCountryCodeState(selected.countryCode);
      setYearState(selected.year);
      setLeaveDaysError(null);
    },
    [plans]
  );

  const setCountryCode = useCallback(
    (valueOrFn) => {
      const nextCountry =
        typeof valueOrFn === 'function' ? valueOrFn(countryCode) : valueOrFn;
      setCountryCodeState(nextCountry);

      if (
        !activePlan ||
        activePlan.countryCode !== nextCountry ||
        activePlan.year !== year
      ) {
        const matchingPlan = plans.find(
          (p) => p.countryCode === nextCountry && p.year === year
        );
        if (matchingPlan) {
          setActivePlanId(matchingPlan.id);
        } else {
          setActivePlanId(null);
          setLeaveDays([]);
          setLeaveDaysLoading(false);
          setLeaveDaysError(null);
        }
      }
    },
    [countryCode, year, activePlan, plans]
  );

  const setYear = useCallback(
    (valueOrFn) => {
      const nextYear =
        typeof valueOrFn === 'function' ? valueOrFn(year) : valueOrFn;
      setYearState(nextYear);

      if (
        !activePlan ||
        activePlan.countryCode !== countryCode ||
        activePlan.year !== nextYear
      ) {
        const matchingPlan = plans.find(
          (p) => p.countryCode === countryCode && p.year === nextYear
        );
        if (matchingPlan) {
          setActivePlanId(matchingPlan.id);
        } else {
          setActivePlanId(null);
          setLeaveDays([]);
          setLeaveDaysLoading(false);
          setLeaveDaysError(null);
        }
      }
    },
    [countryCode, year, activePlan, plans]
  );

  const createPlan = useCallback(
    async ({ title, countryCode: code, year: planYear, notes }) => {
      setSaving(true);
      setPlansError(null);

      try {
        const created = await createPlanApi({
          title,
          countryCode: code,
          year: Number(planYear),
          notes,
        });

        setPlans((prev) => [created, ...prev]);
        setActivePlanId(created.id);
        setCountryCodeState(created.countryCode);
        setYearState(created.year);
        setLeaveDays([]);

        return { ok: true, plan: created };
      } catch (err) {
        const message = err.message || 'Could not create plan.';
        setPlansError(message);
        return { ok: false, error: message };
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const updatePlan = useCallback(async (planId, updates) => {
    setSaving(true);
    setPlansError(null);

    try {
      const updated = await updatePlanApi(planId, updates);
      setPlans((prev) =>
        prev.map((p) => (p.id === updated.id ? updated : p))
      );
      return { ok: true, plan: updated };
    } catch (err) {
      const message = err.message || 'Could not update plan.';
      setPlansError(message);
      return { ok: false, error: message };
    } finally {
      setSaving(false);
    }
  }, []);

  const deletePlan = useCallback(
    async (planId) => {
      setSaving(true);
      setPlansError(null);

      try {
        await deletePlanApi(planId);
        const remaining = plans.filter((p) => p.id !== planId);
        setPlans(remaining);

        if (activePlanId === planId) {
          if (remaining.length > 0) {
            setActivePlanId(remaining[0].id);
            setCountryCodeState(remaining[0].countryCode);
            setYearState(remaining[0].year);
          } else {
            setActivePlanId(null);
            setLeaveDays([]);
            setLeaveDaysLoading(false);
            setLeaveDaysError(null);
          }
        }

        return { ok: true };
      } catch (err) {
        const message = err.message || 'Could not delete plan.';
        setPlansError(message);
        return { ok: false, error: message };
      } finally {
        setSaving(false);
      }
    },
    [plans, activePlanId]
  );

  const addLeaveDay = useCallback(
    async ({ date, note = '' }) => {
      setSaving(true);
      setLeaveDaysError(null);

      try {
        let targetPlanId = activePlanId;
        let createdPlan = null;

        if (!targetPlanId) {
          if (typeof date !== 'string' || !date.startsWith(`${year}-`)) {
            throw new Error(`Leave date must belong to selected year ${year}`);
          }

          const countryObj = countries.find(
            (c) => c.countryCode === countryCode
          );
          const defaultTitle = `${countryObj?.name || countryCode} ${year}`;

          createdPlan = await createPlanApi({
            title: defaultTitle,
            countryCode,
            year,
            notes: null,
          });
          targetPlanId = createdPlan.id;
        }

        const createdDay = await createLeaveDayApi(targetPlanId, {
          date,
          note: note.trim(),
        });

        if (createdPlan) {
          setPlans((prev) => [
            { ...createdPlan, leaveDayCount: 1 },
            ...prev,
          ]);
          setActivePlanId(createdPlan.id);
        } else {
          setPlans((prev) =>
            prev.map((p) =>
              p.id === targetPlanId
                ? { ...p, leaveDayCount: (p.leaveDayCount ?? 0) + 1 }
                : p
            )
          );
        }

        setLeaveDays((prev) =>
          [...prev, createdDay].sort((a, b) => a.date.localeCompare(b.date))
        );

        return { ok: true, leaveDay: createdDay };
      } catch (err) {
        const message = err.message || 'Could not save leave day.';
        setLeaveDaysError(message);
        return { ok: false, error: message };
      } finally {
        setSaving(false);
      }
    },
    [activePlanId, countries, countryCode, year]
  );

  const updateLeaveDay = useCallback(
    async (leaveDayId, updates) => {
      if (!activePlanId) {
        return { ok: false, error: 'No active plan selected.' };
      }

      setSaving(true);
      setLeaveDaysError(null);

      try {
        const updated = await updateLeaveDayApi(
          activePlanId,
          leaveDayId,
          updates
        );

        setLeaveDays((prev) =>
          prev
            .map((item) => (item.id === updated.id ? updated : item))
            .sort((a, b) => a.date.localeCompare(b.date))
        );

        return { ok: true, leaveDay: updated };
      } catch (err) {
        const message = err.message || 'Could not update leave day.';
        setLeaveDaysError(message);
        return { ok: false, error: message };
      } finally {
        setSaving(false);
      }
    },
    [activePlanId]
  );

  const removeLeaveDay = useCallback(
    async (id) => {
      if (!activePlanId) {
        return { ok: false, error: 'No active plan selected.' };
      }

      setSaving(true);
      setLeaveDaysError(null);

      try {
        await deleteLeaveDayApi(activePlanId, id);

        setLeaveDays((prev) => prev.filter((item) => item.id !== id));
        setPlans((prev) =>
          prev.map((p) =>
            p.id === activePlanId
              ? {
                ...p,
                leaveDayCount: Math.max(0, (p.leaveDayCount ?? 1) - 1),
              }
              : p
          )
        );

        return { ok: true };
      } catch (err) {
        const message = err.message || 'Could not delete leave day.';
        setLeaveDaysError(message);
        return { ok: false, error: message };
      } finally {
        setSaving(false);
      }
    },
    [activePlanId]
  );

  const clearErrors = useCallback(() => {
    setPlansError(null);
    setLeaveDaysError(null);
  }, []);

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
      plans,
      plansLoading,
      plansError,
      activePlanId,
      activePlan,
      selectPlan,
      createPlan,
      updatePlan,
      deletePlan,
      refreshPlans,
      leaveDays,
      leaveDaysLoading,
      leaveDaysError,
      saving,
      addLeaveDay,
      updateLeaveDay,
      removeLeaveDay,
      clearErrors,
    }),
    [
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
      plans,
      plansLoading,
      plansError,
      activePlanId,
      activePlan,
      selectPlan,
      createPlan,
      updatePlan,
      deletePlan,
      refreshPlans,
      leaveDays,
      leaveDaysLoading,
      leaveDaysError,
      saving,
      addLeaveDay,
      updateLeaveDay,
      removeLeaveDay,
      clearErrors,
    ]
  );

  return (
    <PlannerContext.Provider value={value}>
      {children}
    </PlannerContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used within a PlannerProvider');
  }
  return context;
}
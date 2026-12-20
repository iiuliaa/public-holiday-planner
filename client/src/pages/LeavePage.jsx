import { useMemo } from 'react';
import { Box, Typography, Alert } from '@mui/material';
import { usePlanner } from '../context/PlannerContext';
import PlanManager from '../components/PlanManager';
import LeaveForm from '../components/LeaveForm';
import LeaveList from '../components/LeaveList';

export default function LeavePage() {
  const {
    countryCode,
    year,
    countries,
    plans,
    plansLoading,
    plansError,
    activePlan,
    selectPlan,
    createPlan,
    updatePlan,
    deletePlan,
    leaveDays,
    leaveDaysLoading,
    leaveDaysError,
    saving,
    addLeaveDay,
    updateLeaveDay,
    removeLeaveDay,
    clearErrors,
    holidays,
  } = usePlanner();

  const existingDates = useMemo(
    () => new Set(leaveDays.map((item) => item.date)),
    [leaveDays]
  );

  const holidayDates = useMemo(
    () => new Set(holidays.map((item) => item.date)),
    [holidays]
  );

  const errorMessage = plansError || leaveDaysError;

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        My Leave Days
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Manage your holiday plans and personal days off. Everything is persisted in PostgreSQL and combined with public holidays to highlight long breaks.
      </Typography>

      {errorMessage && (
        <Alert severity="error" onClose={clearErrors} sx={{ mb: 2.5 }}>
          {errorMessage}
        </Alert>
      )}

      <PlanManager
        plans={plans}
        plansLoading={plansLoading}
        activePlan={activePlan}
        countryCode={countryCode}
        year={year}
        countries={countries}
        saving={saving}
        onSelectPlan={selectPlan}
        onCreatePlan={createPlan}
        onUpdatePlan={updatePlan}
        onDeletePlan={deletePlan}
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <LeaveForm
          year={year}
          existingDates={existingDates}
          holidayDates={holidayDates}
          saving={saving}
          onAddLeave={addLeaveDay}
        />

        <LeaveList
          year={year}
          leaveDays={leaveDays}
          loading={leaveDaysLoading}
          saving={saving}
          onUpdateLeave={updateLeaveDay}
          onRemoveLeave={removeLeaveDay}
        />
      </Box>
    </Box>
  );
}
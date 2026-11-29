import { useMemo } from 'react';
import { Box, Typography } from '@mui/material';
import { usePlanner } from '../context/PlannerContext';
import LeaveForm from '../components/LeaveForm';
import LeaveList from '../components/LeaveList';

export default function LeavePage() {
  const { leaveDays, addLeaveDay, removeLeaveDay, holidays } = usePlanner();

  const existingDates = useMemo(
    () => new Set(leaveDays.map((item) => item.date)),
    [leaveDays]
  );

  const holidayDates = useMemo(
    () => new Set(holidays.map((item) => item.date)),
    [holidays]
  );

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        My Leave Days
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Plan your personal days off and keep notes. These dates are stored locally and combined with public holidays to highlight long breaks.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <LeaveForm
          existingDates={existingDates}
          holidayDates={holidayDates}
          onAddLeave={addLeaveDay}
        />

        <LeaveList
          leaveDays={leaveDays}
          onRemoveLeave={removeLeaveDay}
        />
      </Box>
    </Box>
  );
}
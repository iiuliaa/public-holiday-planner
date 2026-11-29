import { useMemo } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Typography,
  Paper,
  Stack,
  Chip,
  Button,
  Divider,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { usePlanner } from '../context/PlannerContext';
import { calculateLongBreaks, findBridgeOpportunities } from '../utils/breaksUtils';
import { formatReadableDate } from '../utils/dateUtils';
import BreakCard from '../components/BreakCard';
import StatusFeedback from '../components/StatusFeedback';

export default function BreaksPage() {
  const {
    countryCode,
    year,
    countries,
    holidays,
    holidaysLoading,
    holidaysError,
    retryHolidays,
    leaveDays,
    addLeaveDay,
  } = usePlanner();

  const countryName = useMemo(() => {
    const match = countries.find((c) => c.countryCode === countryCode);
    return match ? match.name : countryCode;
  }, [countries, countryCode]);

  const longBreaks = useMemo(
    () => calculateLongBreaks(year, holidays, leaveDays),
    [year, holidays, leaveDays]
  );

  const bridgeOpportunities = useMemo(
    () => findBridgeOpportunities(year, holidays, leaveDays),
    [year, holidays, leaveDays]
  );

  const longestBreakDays = useMemo(
    () => longBreaks.reduce((max, item) => Math.max(max, item.totalDays), 0),
    [longBreaks]
  );

  const leaveInYearCount = useMemo(
    () => leaveDays.filter((item) => item.date.startsWith(`${year}-`)).length,
    [leaveDays, year]
  );

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Long Breaks ({year})
          </Typography>
          <Typography color="text.secondary">
            Consecutive stretches of 3+ days off for <strong>{countryName}</strong>, combining weekends, public holidays, and your planned leave.
          </Typography>
        </Box>

        <Button component={RouterLink} to="/leave" variant="outlined" sx={{ flexShrink: 0 }}>
          Manage Leave Days
        </Button>
      </Stack>

      <StatusFeedback
        loading={holidaysLoading}
        loadingMessage={`Calculating long breaks for ${countryName} (${year})...`}
        error={holidaysError}
        onRetry={retryHolidays}
        isEmpty={!holidaysLoading && !holidaysError && longBreaks.length === 0}
        emptyTitle="No long breaks found"
        emptyMessage={`No stretches of 3 or more consecutive days off were found for ${countryName} in ${year}. Try adding personal leave days on the My Leave page.`}
      />

      {!holidaysLoading && !holidaysError && (
        <>
          {/* Sumar rapid */}
          {longBreaks.length > 0 && (
            <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
              <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap alignItems="center">
                <Chip label={`Long breaks: ${longBreaks.length}`} color="primary" />
                <Chip label={`Longest stretch: ${longestBreakDays} days`} color="secondary" />
                <Chip
                  label={`Your leave days in ${year}: ${leaveInYearCount}`}
                  variant="outlined"
                />
              </Stack>
            </Paper>
          )}

          {/* Sugestii inteligente de punți (1 zi concediu -> 4+ zile libere) */}
          {bridgeOpportunities.length > 0 && (
            <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                <LightbulbIcon color="warning" />
                <Typography variant="h6" component="h2" fontWeight={600}>
                  Smart Bridge Suggestions
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Take just <strong>1 leave day</strong> on any date below to unlock a longer break:
              </Typography>

              <Stack spacing={1.5} divider={<Divider flexItem />}>
                {bridgeOpportunities.map((opportunity) => (
                  <Stack
                    key={opportunity.bridgeDate}
                    direction={{ xs: 'column', sm: 'row' }}
                    justifyContent="space-between"
                    alignItems={{ xs: 'flex-start', sm: 'center' }}
                    spacing={1.5}
                  >
                    <Box>
                      <Typography variant="body1" fontWeight={600}>
                        Take {formatReadableDate(opportunity.bridgeDate)} off
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Unlocks a <strong>{opportunity.totalDays}-day break</strong> (
                        {formatReadableDate(opportunity.startDate)} —{' '}
                        {formatReadableDate(opportunity.endDate)})
                      </Typography>
                    </Box>

                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={() =>
                        addLeaveDay({
                          date: opportunity.bridgeDate,
                          note: `Bridge day (${opportunity.totalDays}-day break)`,
                        })
                      }
                      sx={{ flexShrink: 0 }}
                    >
                      Add as Leave Day
                    </Button>
                  </Stack>
                ))}
              </Stack>
            </Paper>
          )}

          {/* Lista de carduri cu minivacanțe */}
          {longBreaks.length > 0 && (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                gap: 2.5,
              }}
            >
              {longBreaks.map((breakItem) => (
                <BreakCard key={breakItem.id} breakItem={breakItem} />
              ))}
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
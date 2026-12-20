import { useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
  Chip,
  Alert,
} from '@mui/material';
import { usePlanner } from '../context/PlannerContext';
import { groupHolidaysByMonth, mergeHolidaysByDate } from '../utils/dateUtils';
import MonthHolidayCard from '../components/MonthHolidayCard';
import StatusFeedback from '../components/StatusFeedback';

const CURRENT_YEAR = new Date().getFullYear();
const AVAILABLE_YEARS = Array.from({ length: 6 }, (_, i) => CURRENT_YEAR + i);

export default function PlannerPage() {
  const {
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
  } = usePlanner();

  const groupedMonths = useMemo(() => groupHolidaysByMonth(holidays), [holidays]);

  const stats = useMemo(() => {
    const uniqueDays = mergeHolidaysByDate(holidays);
    const weekdayCount = uniqueDays.filter((d) => !d.isWeekend).length;
    const weekendCount = uniqueDays.length - weekdayCount;
    return {
      total: uniqueDays.length,
      weekdayCount,
      weekendCount,
    };
  }, [holidays]);

  const selectedCountryValue = countries.some((c) => c.countryCode === countryCode)
    ? countryCode
    : '';

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Public Holiday Planner
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Choose a country and year to view official public holidays grouped by month.
      </Typography>

      {countriesError && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {countriesError}
        </Alert>
      )}

      {/* Bara de filtre: Țară + An */}
      <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <FormControl fullWidth sx={{ maxWidth: { sm: 320 } }} disabled={countriesLoading}>
            <InputLabel id="country-select-label">Country</InputLabel>
            <Select
              labelId="country-select-label"
              id="country-select"
              value={selectedCountryValue}
              label="Country"
              onChange={(e) => setCountryCode(e.target.value)}
            >
              {countries.map((country) => (
                <MenuItem key={country.countryCode} value={country.countryCode}>
                  {country.name} ({country.countryCode})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl sx={{ minWidth: { xs: '100%', sm: 140 } }}>
            <InputLabel id="year-select-label">Year</InputLabel>
            <Select
              labelId="year-select-label"
              id="year-select"
              value={year}
              label="Year"
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {AVAILABLE_YEARS.map((y) => (
                <MenuItem key={y} value={y}>
                  {y}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {!holidaysLoading && !holidaysError && stats.total > 0 && (
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ ml: { sm: 'auto' } }}>
              <Chip label={`Total days: ${stats.total}`} variant="outlined" />
              <Chip label={`Weekdays: ${stats.weekdayCount}`} color="secondary" />
              <Chip label={`Weekend: ${stats.weekendCount}`} color="default" variant="outlined" />
            </Stack>
          )}
        </Stack>
      </Paper>

      {/* Stările Loading / Error / Empty */}
      <StatusFeedback
        loading={holidaysLoading}
        loadingMessage={`Loading public holidays for ${countryCode} (${year})...`}
        error={holidaysError}
        onRetry={retryHolidays}
        isEmpty={!holidaysLoading && !holidaysError && groupedMonths.length === 0}
        emptyTitle="No public holidays found"
        emptyMessage={`No holiday data was returned for ${countryCode} in ${year}.`}
      />

      {/* Grid-ul cu sărbătorile grupate pe luni */}
      {!holidaysLoading && !holidaysError && groupedMonths.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
            },
            gap: 2.5,
          }}
        >
          {groupedMonths.map((group) => (
            <MonthHolidayCard
              key={group.monthIndex}
              monthName={group.monthName}
              days={group.days}
            />
          ))}
        </Box>
      )}
    </Box>
  );
}
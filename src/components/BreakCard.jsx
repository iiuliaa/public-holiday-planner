import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Stack,
  Divider,
} from '@mui/material';
import { formatReadableDate } from '../utils/dateUtils';

const TYPE_STYLES = {
  holiday: { label: 'Public Holiday', color: 'primary', variant: 'filled' },
  leave: { label: 'My Leave', color: 'secondary', variant: 'filled' },
  weekend: { label: 'Weekend', color: 'default', variant: 'outlined' },
};

export default function BreakCard({ breakItem }) {
  const { startDate, endDate, totalDays, holidayCount, leaveCount, days } = breakItem;

  return (
    <Card
      variant="outlined"
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          px: 2.5,
          py: 1.75,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1.5,
          bgcolor: 'action.hover',
        }}
      >
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            {formatReadableDate(startDate)} — {formatReadableDate(endDate)}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
            {holidayCount > 0 && (
              <Typography variant="caption" color="text.secondary">
                {holidayCount} {holidayCount === 1 ? 'holiday' : 'holidays'}
              </Typography>
            )}
            {leaveCount > 0 && (
              <Typography variant="caption" color="secondary.main" fontWeight={600}>
                • {leaveCount} leave {leaveCount === 1 ? 'day' : 'days'}
              </Typography>
            )}
          </Stack>
        </Box>

        <Chip
          label={`${totalDays} days`}
          color="primary"
          sx={{ fontWeight: 700, flexShrink: 0 }}
        />
      </Box>

      <Divider />

      <CardContent sx={{ flexGrow: 1, p: 2 }}>
        <Stack spacing={1}>
          {days.map((day) => {
            const style = TYPE_STYLES[day.type];
            const detailText =
              day.holidayNames.length > 0
                ? day.holidayNames.join(' / ')
                : day.leaveNote || day.weekday;

            return (
              <Box
                key={day.date}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  py: 0.5,
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={600}>
                    {formatReadableDate(day.date)}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: 'block', wordBreak: 'break-word' }}
                  >
                    {detailText}
                  </Typography>
                </Box>

                <Chip
                  label={style.label}
                  size="small"
                  color={style.color}
                  variant={style.variant}
                  sx={{ flexShrink: 0 }}
                />
              </Box>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}
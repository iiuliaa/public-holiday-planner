import {
  Card,
  CardContent,
  Typography,
  Box,
  Stack,
  Divider,
} from '@mui/material';
import { formatReadableDate } from '../utils/dateUtils';

const TYPE_STYLES = {
  holiday: {
    label: 'Holiday',
    bgcolor: '#5E1D28',
    color: '#FAF7F2',
    border: 'none',
  },
  leave: {
    label: 'My Leave',
    bgcolor: '#F0E4E6',
    color: '#5E1D28',
    border: '1px solid #D6BFC3',
  },
  weekend: {
    label: 'Weekend',
    bgcolor: 'transparent',
    color: '#756865',
    border: '1px solid #E2D9CC',
  },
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
          pt: 2.25,
          pb: 1.5,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontSize: '1.08rem', color: 'text.primary' }}>
            {formatReadableDate(startDate)} — {formatReadableDate(endDate)}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
            {holidayCount > 0 && (
              <Typography variant="caption" color="text.secondary">
                {holidayCount} {holidayCount === 1 ? 'holiday' : 'holidays'}
              </Typography>
            )}
            {leaveCount > 0 && (
              <Typography variant="caption" color="primary.main" fontWeight={600}>
                • {leaveCount} leave {leaveCount === 1 ? 'day' : 'days'}
              </Typography>
            )}
          </Stack>
        </Box>

        <Typography
          variant="caption"
          sx={{
            px: 1.25,
            py: 0.4,
            borderRadius: 1,
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            fontWeight: 600,
            flexShrink: 0,
          }}
        >
          {totalDays} days
        </Typography>
      </Box>

      <Divider sx={{ mx: 2.5 }} />

      <CardContent sx={{ flexGrow: 1, px: 2.5, py: 2 }}>
        <Stack spacing={1.25}>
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

                <Typography
                  variant="caption"
                  sx={{
                    px: 1,
                    py: 0.25,
                    borderRadius: 1,
                    fontWeight: 500,
                    flexShrink: 0,
                    bgcolor: style.bgcolor,
                    color: style.color,
                    border: style.border,
                  }}
                >
                  {style.label}
                </Typography>
              </Box>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}
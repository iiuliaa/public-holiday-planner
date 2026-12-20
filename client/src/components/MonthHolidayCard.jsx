import {
  Card,
  CardContent,
  Typography,
  Box,
  Divider,
  Stack,
} from '@mui/material';

export default function MonthHolidayCard({ monthName, days }) {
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
          alignItems: 'baseline',
          justifyContent: 'space-between',
        }}
      >
        <Typography variant="h6" component="h2" sx={{ color: 'primary.main', fontSize: '1.2rem' }}>
          {monthName}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontWeight: 600,
          }}
        >
          {days.length} {days.length === 1 ? 'day' : 'days'}
        </Typography>
      </Box>

      <Divider sx={{ mx: 2.5 }} />

      <CardContent sx={{ flexGrow: 1, px: 2.5, py: 2 }}>
        <Stack spacing={1.75}>
          {days.map((day) => (
            <Box
              key={day.date}
              sx={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', gap: 1.75, alignItems: 'baseline', minWidth: 0 }}>
                <Typography
                  sx={{
                    minWidth: 24,
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    fontVariantNumeric: 'tabular-nums',
                    color: day.isWeekend ? 'text.secondary' : 'primary.main',
                    flexShrink: 0,
                  }}
                >
                  {String(day.dayOfMonth).padStart(2, '0')}
                </Typography>

                <Stack spacing={0.5} sx={{ minWidth: 0 }}>
                  {day.entries.map((entry) => (
                    <Box key={entry.name}>
                      <Typography variant="body2" fontWeight={600} sx={{ lineHeight: 1.35 }}>
                        {entry.name}
                      </Typography>
                      {entry.localName && entry.localName !== entry.name && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          {entry.localName}
                        </Typography>
                      )}
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Typography
                variant="caption"
                sx={{
                  px: 1,
                  py: 0.25,
                  borderRadius: 1,
                  flexShrink: 0,
                  fontWeight: 500,
                  bgcolor: day.isWeekend ? 'transparent' : 'primary.light',
                  color: day.isWeekend ? 'text.secondary' : 'primary.main',
                  border: day.isWeekend ? '1px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                {day.weekday.slice(0, 3)}
              </Typography>
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
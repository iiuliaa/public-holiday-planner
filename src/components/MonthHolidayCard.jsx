import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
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
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          bgcolor: 'action.hover',
        }}
      >
        <Typography variant="h6" component="h2" fontWeight={600}>
          {monthName}
        </Typography>
        <Chip
          label={`${days.length} ${days.length === 1 ? 'day' : 'days'}`}
          size="small"
          color="primary"
          variant="outlined"
        />
      </Box>

      <Divider />

      <CardContent sx={{ flexGrow: 1, p: 2 }}>
        <Stack spacing={1.5} divider={<Divider flexItem />}>
          {days.map((day) => (
            <Box
              key={day.date}
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', minWidth: 0 }}>
                <Box
                  sx={{
                    minWidth: 36,
                    height: 36,
                    borderRadius: 1.5,
                    bgcolor: day.isWeekend ? 'grey.200' : 'primary.main',
                    color: day.isWeekend ? 'text.secondary' : 'primary.contrastText',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    flexShrink: 0,
                  }}
                >
                  {day.dayOfMonth}
                </Box>

                <Stack spacing={0.75} sx={{ minWidth: 0 }}>
                  {day.entries.map((entry) => (
                    <Box key={entry.name}>
                      <Typography variant="body1" fontWeight={600} sx={{ lineHeight: 1.3 }}>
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

              <Chip
                label={day.weekday}
                size="small"
                color={day.isWeekend ? 'default' : 'secondary'}
                variant={day.isWeekend ? 'outlined' : 'filled'}
                sx={{ flexShrink: 0 }}
              />
            </Box>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}
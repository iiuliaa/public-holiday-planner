import { Typography, Box } from '@mui/material';

export default function BreaksPage() {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Long Breaks
      </Typography>
      <Typography color="text.secondary">
        Detected multi-day breaks connecting weekends, holidays, and leave will appear here.
      </Typography>
    </Box>
  );
}
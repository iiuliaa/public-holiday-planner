import { Typography, Box } from '@mui/material';

export default function LeavePage() {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        My Personal Leave
      </Typography>
      <Typography color="text.secondary">
        Personal leave form and saved leave days will appear here.
      </Typography>
    </Box>
  );
}
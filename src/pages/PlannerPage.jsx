import { Typography, Box } from '@mui/material';

export default function PlannerPage() {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Public Holiday Planner
      </Typography>
      <Typography color="text.secondary">
        Country/year selector and holidays grouped by month will appear here.
      </Typography>
    </Box>
  );
}
import { Box, CircularProgress, Alert, Button, Typography, Paper } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

export default function StatusFeedback({
  loading = false,
  loadingMessage = 'Loading data...',
  error = null,
  onRetry,
  isEmpty = false,
  emptyTitle = 'Nothing to show',
  emptyMessage = 'No items available for the current selection.',
}) {
  if (loading) {
    return (
      <Box
        role="status"
        aria-live="polite"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 6,
          gap: 2,
        }}
      >
        <CircularProgress />
        <Typography color="text.secondary">{loadingMessage}</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert
        severity="error"
        sx={{ my: 2 }}
        action={
          onRetry ? (
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={onRetry}
            >
              Retry
            </Button>
          ) : null
        }
      >
        {error}
      </Alert>
    );
  }

  if (isEmpty) {
    return (
      <Paper
        variant="outlined"
        sx={{ p: 4, textAlign: 'center', my: 2, bgcolor: 'background.paper' }}
      >
        <Typography variant="h6" gutterBottom>
          {emptyTitle}
        </Typography>
        <Typography color="text.secondary">{emptyMessage}</Typography>
      </Paper>
    );
  }

  return null;
}
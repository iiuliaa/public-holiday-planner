import { useState } from 'react';
import {
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { isWeekendDate } from '../utils/dateUtils';

const MAX_NOTE_LENGTH = 200;

export default function LeaveForm({
  year,
  existingDates,
  holidayDates,
  saving = false,
  onAddLeave,
}) {
  const [date, setDate] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const isSelectedWeekend = date ? isWeekendDate(date) : false;
  const isSelectedHoliday = date ? holidayDates.has(date) : false;

  function validate() {
    const nextErrors = {};

    if (!date) {
      nextErrors.date = 'Please select a date.';
    } else if (!date.startsWith(`${year}-`)) {
      nextErrors.date = `Please select a date in ${year}.`;
    } else if (existingDates.has(date)) {
      nextErrors.date = 'This date is already in your leave list.';
    }

    if (note.trim().length > MAX_NOTE_LENGTH) {
      nextErrors.note = `Note must be ${MAX_NOTE_LENGTH} characters or fewer.`;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);
    if (!validate()) return;

    const result = await onAddLeave({ date, note: note.trim() });
    if (result?.ok) {
      setDate('');
      setNote('');
      setErrors({});
    } else if (result?.error) {
      setSubmitError(result.error);
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography variant="h6" component="h2" gutterBottom>
        Add a Leave Day
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        Pick a day you plan to take off in {year}. Entries are saved to your database plan.
      </Typography>

      <Stack component="form" onSubmit={handleSubmit} spacing={2.5} noValidate>
        {submitError && <Alert severity="error">{submitError}</Alert>}

        <TextField
          id="leave-date"
          label="Date"
          type="date"
          required
          fullWidth
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
          }}
          error={Boolean(errors.date)}
          helperText={errors.date || `Select a date in ${year} (YYYY-MM-DD)`}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: {
              min: `${year}-01-01`,
              max: `${year}-12-31`,
            },
          }}
        />

        {!errors.date && (isSelectedWeekend || isSelectedHoliday) && (
          <Alert severity="info">
            {isSelectedHoliday
              ? 'Heads up: this date is already a public holiday for the selected country.'
              : 'Heads up: this date falls on a weekend.'}
          </Alert>
        )}

        <TextField
          id="leave-note"
          label="Note (optional)"
          placeholder="e.g. Bridge day after May 1, family trip..."
          multiline
          minRows={2}
          fullWidth
          value={note}
          onChange={(e) => {
            setNote(e.target.value);
            if (errors.note) setErrors((prev) => ({ ...prev, note: undefined }));
          }}
          error={Boolean(errors.note)}
          helperText={
            errors.note || `${note.trim().length}/${MAX_NOTE_LENGTH} characters`
          }
        />

        <Button
          type="submit"
          variant="contained"
          size="large"
          startIcon={<AddIcon />}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Add Leave Day'}
        </Button>
      </Stack>
    </Paper>
  );
}
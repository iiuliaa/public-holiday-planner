import { useState } from 'react';
import {
    Paper,
    Typography,
    Stack,
    Box,
    Chip,
    IconButton,
    Divider,
    Tooltip,
    TextField,
    Alert,
    CircularProgress,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import StatusFeedback from './StatusFeedback';
import {
    formatReadableDate,
    getWeekdayName,
    isWeekendDate,
} from '../utils/dateUtils';

const MAX_NOTE_LENGTH = 200;

export default function LeaveList({
    year,
    leaveDays,
    loading = false,
    saving = false,
    onUpdateLeave,
    onRemoveLeave,
}) {
    const [editingId, setEditingId] = useState(null);
    const [editDate, setEditDate] = useState('');
    const [editNote, setEditNote] = useState('');
    const [editError, setEditError] = useState(null);

    function startEdit(item) {
        setEditingId(item.id);
        setEditDate(item.date);
        setEditNote(item.note || '');
        setEditError(null);
    }

    function cancelEdit() {
        setEditingId(null);
        setEditDate('');
        setEditNote('');
        setEditError(null);
    }

    async function saveEdit(item) {
        setEditError(null);

        if (!editDate) {
            setEditError('Please select a date.');
            return;
        }

        if (!editDate.startsWith(`${year}-`)) {
            setEditError(`Date must belong to ${year}.`);
            return;
        }

        const duplicate = leaveDays.some(
            (entry) => entry.id !== item.id && entry.date === editDate
        );
        if (duplicate) {
            setEditError('Another leave day already uses this date.');
            return;
        }

        if (editNote.trim().length > MAX_NOTE_LENGTH) {
            setEditError(`Note must be ${MAX_NOTE_LENGTH} characters or fewer.`);
            return;
        }

        const result = await onUpdateLeave(item.id, {
            date: editDate,
            note: editNote.trim(),
        });

        if (result?.ok) {
            cancelEdit();
        } else {
            setEditError(result?.error || 'Could not update leave day.');
        }
    }

    if (loading) {
        return (
            <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
                <CircularProgress size={28} />
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    Loading leave days...
                </Typography>
            </Paper>
        );
    }

    if (leaveDays.length === 0) {
        return (
            <StatusFeedback
                isEmpty
                emptyTitle="No leave days planned yet"
                emptyMessage="Use the form to add your personal days off. They will also be combined with public holidays on the Long Breaks page."
            />
        );
    }

    return (
        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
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
                    Planned Leave Days
                </Typography>
                <Chip
                    label={`${leaveDays.length} ${leaveDays.length === 1 ? 'day' : 'days'}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                />
            </Box>

            <Divider />

            <Stack divider={<Divider flexItem />}>
                {leaveDays.map((item) => {
                    const isEditing = editingId === item.id;
                    const weekday = getWeekdayName(item.date);
                    const weekend = isWeekendDate(item.date);

                    if (isEditing) {
                        return (
                            <Box key={item.id} sx={{ px: 2.5, py: 2 }}>
                                <Stack spacing={1.5}>
                                    {editError && <Alert severity="error">{editError}</Alert>}

                                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                                        <TextField
                                            label="Date"
                                            type="date"
                                            size="small"
                                            value={editDate}
                                            onChange={(e) => setEditDate(e.target.value)}
                                            slotProps={{
                                                inputLabel: { shrink: true },
                                                htmlInput: {
                                                    min: `${year}-01-01`,
                                                    max: `${year}-12-31`,
                                                },
                                            }}
                                        />

                                        <TextField
                                            label="Note"
                                            size="small"
                                            fullWidth
                                            value={editNote}
                                            onChange={(e) => setEditNote(e.target.value)}
                                            slotProps={{ htmlInput: { maxLength: MAX_NOTE_LENGTH } }}
                                        />
                                    </Stack>

                                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                                        <Tooltip title="Save changes">
                                            <IconButton
                                                color="primary"
                                                onClick={() => saveEdit(item)}
                                                disabled={saving}
                                                aria-label="Save leave day changes"
                                            >
                                                <CheckIcon />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Cancel">
                                            <IconButton
                                                onClick={cancelEdit}
                                                disabled={saving}
                                                aria-label="Cancel editing"
                                            >
                                                <CloseIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </Stack>
                                </Stack>
                            </Box>
                        );
                    }

                    return (
                        <Box
                            key={item.id}
                            sx={{
                                px: 2.5,
                                py: 2,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 2,
                            }}
                        >
                            <Box sx={{ minWidth: 0 }}>
                                <Stack
                                    direction="row"
                                    spacing={1}
                                    alignItems="center"
                                    flexWrap="wrap"
                                    useFlexGap
                                >
                                    <Typography variant="body1" fontWeight={600}>
                                        {formatReadableDate(item.date)}
                                    </Typography>
                                    <Chip
                                        label={weekday}
                                        size="small"
                                        color={weekend ? 'default' : 'secondary'}
                                        variant={weekend ? 'outlined' : 'filled'}
                                    />
                                </Stack>

                                {item.note && (
                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mt: 0.5, wordBreak: 'break-word' }}
                                    >
                                        {item.note}
                                    </Typography>
                                )}
                            </Box>

                            <Stack direction="row" spacing={0.5}>
                                <Tooltip title="Edit leave day">
                                    <IconButton
                                        onClick={() => startEdit(item)}
                                        disabled={saving}
                                        aria-label={`Edit leave day on ${item.date}`}
                                    >
                                        <EditOutlinedIcon />
                                    </IconButton>
                                </Tooltip>

                                <Tooltip title="Remove leave day">
                                    <IconButton
                                        color="error"
                                        onClick={() => onRemoveLeave(item.id)}
                                        disabled={saving}
                                        aria-label={`Remove leave day on ${item.date}`}
                                    >
                                        <DeleteOutlineIcon />
                                    </IconButton>
                                </Tooltip>
                            </Stack>
                        </Box>
                    );
                })}
            </Stack>
        </Paper>
    );
}
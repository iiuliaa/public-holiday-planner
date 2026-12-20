import { useState } from 'react';
import {
    Paper,
    Stack,
    Box,
    Typography,
    TextField,
    MenuItem,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Alert,
    Chip,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';

export default function PlanManager({
    plans,
    plansLoading,
    activePlan,
    countryCode,
    year,
    countries,
    saving,
    onSelectPlan,
    onCreatePlan,
    onUpdatePlan,
    onDeletePlan,
}) {
    const [dialogMode, setDialogMode] = useState(null); // 'create' | 'edit' | null
    const [title, setTitle] = useState('');
    const [planCountry, setPlanCountry] = useState(countryCode);
    const [planYear, setPlanYear] = useState(String(year));
    const [notes, setNotes] = useState('');
    const [formError, setFormError] = useState(null);

    function openCreateDialog() {
        const countryObj = countries.find((c) => c.countryCode === countryCode);
        setTitle(`${countryObj?.name || countryCode} ${year}`);
        setPlanCountry(countryCode);
        setPlanYear(String(year));
        setNotes('');
        setFormError(null);
        setDialogMode('create');
    }

    function openEditDialog() {
        if (!activePlan) return;
        setTitle(activePlan.title);
        setPlanCountry(activePlan.countryCode);
        setPlanYear(String(activePlan.year));
        setNotes(activePlan.notes || '');
        setFormError(null);
        setDialogMode('edit');
    }

    function closeDialog() {
        if (saving) return;
        setDialogMode(null);
        setFormError(null);
    }

    async function handleDialogSubmit(event) {
        event.preventDefault();
        setFormError(null);

        const trimmedTitle = title.trim();
        if (!trimmedTitle) {
            setFormError('Plan title is required.');
            return;
        }

        if (dialogMode === 'create') {
            const parsedYear = Number(planYear);
            if (!Number.isInteger(parsedYear) || parsedYear < 1975 || parsedYear > 2100) {
                setFormError('Year must be between 1975 and 2100.');
                return;
            }

            const result = await onCreatePlan({
                title: trimmedTitle,
                countryCode: planCountry,
                year: parsedYear,
                notes: notes.trim() || null,
            });

            if (result?.ok) {
                setDialogMode(null);
            } else {
                setFormError(result?.error || 'Could not create plan.');
            }
        } else if (dialogMode === 'edit' && activePlan) {
            const result = await onUpdatePlan(activePlan.id, {
                title: trimmedTitle,
                notes: notes.trim() || null,
            });

            if (result?.ok) {
                setDialogMode(null);
            } else {
                setFormError(result?.error || 'Could not update plan.');
            }
        }
    }

    async function handleDelete() {
        if (!activePlan) return;
        const confirmed = window.confirm(
            `Delete plan "${activePlan.title}" and all its leave days?`
        );
        if (!confirmed) return;

        await onDeletePlan(activePlan.id);
    }

    return (
        <>
            <Paper variant="outlined" sx={{ p: 2.5, mb: 3 }}>
                <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={2}
                    alignItems={{ xs: 'stretch', md: 'center' }}
                    justifyContent="space-between"
                >
                    <Box sx={{ flex: 1, minWidth: 240 }}>
                        <TextField
                            select
                            fullWidth
                            size="small"
                            label="Active Holiday Plan"
                            value={activePlan ? String(activePlan.id) : ''}
                            onChange={(e) => {
                                if (e.target.value) {
                                    onSelectPlan(Number(e.target.value));
                                }
                            }}
                            disabled={plansLoading || saving}
                        >
                            {!activePlan && (
                                <MenuItem value="">
                                    <em>
                                        No saved plan for {countryCode} {year} (will auto-create on first leave day)
                                    </em>
                                </MenuItem>
                            )}
                            {plans.map((plan) => (
                                <MenuItem key={plan.id} value={String(plan.id)}>
                                    {plan.title} ({plan.countryCode} · {plan.year}) —{' '}
                                    {plan.leaveDayCount ?? 0}{' '}
                                    {(plan.leaveDayCount ?? 0) === 1 ? 'day' : 'days'}
                                </MenuItem>
                            ))}
                        </TextField>
                    </Box>

                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        <Button
                            variant="contained"
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={openCreateDialog}
                            disabled={saving}
                        >
                            New Plan
                        </Button>

                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<EditOutlinedIcon />}
                            onClick={openEditDialog}
                            disabled={!activePlan || saving}
                        >
                            Edit
                        </Button>

                        <Button
                            variant="outlined"
                            color="error"
                            size="small"
                            startIcon={<DeleteOutlineIcon />}
                            onClick={handleDelete}
                            disabled={!activePlan || saving}
                        >
                            Delete
                        </Button>
                    </Stack>
                </Stack>

                {activePlan && (
                    <Stack
                        direction="row"
                        spacing={1}
                        alignItems="center"
                        flexWrap="wrap"
                        useFlexGap
                        sx={{ mt: 1.5 }}
                    >
                        <Chip label={activePlan.countryCode} size="small" color="primary" variant="outlined" />
                        <Chip label={String(activePlan.year)} size="small" variant="outlined" />
                        {activePlan.notes && (
                            <Typography variant="body2" color="text.secondary">
                                {activePlan.notes}
                            </Typography>
                        )}
                    </Stack>
                )}
            </Paper>

            <Dialog open={Boolean(dialogMode)} onClose={closeDialog} fullWidth maxWidth="sm">
                <Box component="form" onSubmit={handleDialogSubmit} noValidate>
                    <DialogTitle>
                        {dialogMode === 'create' ? 'Create Holiday Plan' : 'Edit Holiday Plan'}
                    </DialogTitle>
                    <DialogContent>
                        <Stack spacing={2.5} sx={{ mt: 1 }}>
                            {formError && <Alert severity="error">{formError}</Alert>}

                            <TextField
                                label="Plan Title"
                                required
                                fullWidth
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                slotProps={{ htmlInput: { maxLength: 120 } }}
                            />

                            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                                <TextField
                                    select
                                    label="Country"
                                    fullWidth
                                    value={planCountry}
                                    onChange={(e) => setPlanCountry(e.target.value)}
                                    disabled={dialogMode === 'edit' || countries.length === 0}
                                >
                                    {countries.length > 0 ? (
                                        countries.map((c) => (
                                            <MenuItem key={c.countryCode} value={c.countryCode}>
                                                {c.name} ({c.countryCode})
                                            </MenuItem>
                                        ))
                                    ) : (
                                        <MenuItem value={planCountry}>{planCountry}</MenuItem>
                                    )}
                                </TextField>

                                <TextField
                                    label="Year"
                                    type="number"
                                    fullWidth
                                    value={planYear}
                                    onChange={(e) => setPlanYear(e.target.value)}
                                    disabled={dialogMode === 'edit'}
                                    slotProps={{ htmlInput: { min: 1975, max: 2100 } }}
                                />
                            </Stack>

                            <TextField
                                label="Notes (optional)"
                                multiline
                                minRows={2}
                                fullWidth
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="e.g. Focus on summer trips and bridge days"
                            />
                        </Stack>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 2 }}>
                        <Button onClick={closeDialog} disabled={saving}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="contained" disabled={saving}>
                            {saving
                                ? 'Saving...'
                                : dialogMode === 'create'
                                    ? 'Create Plan'
                                    : 'Save Changes'}
                        </Button>
                    </DialogActions>
                </Box>
            </Dialog>
        </>
    );
}
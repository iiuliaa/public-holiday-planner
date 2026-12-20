import {
    Paper,
    Typography,
    Stack,
    Box,
    Chip,
    IconButton,
    Divider,
    Tooltip,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import StatusFeedback from './StatusFeedback';
import { formatReadableDate, getWeekdayName, isWeekendDate } from '../utils/dateUtils';

export default function LeaveList({ leaveDays, onRemoveLeave }) {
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
                    const weekday = getWeekdayName(item.date);
                    const weekend = isWeekendDate(item.date);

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
                                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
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

                            <Tooltip title="Remove leave day">
                                <IconButton
                                    color="error"
                                    onClick={() => onRemoveLeave(item.id)}
                                    aria-label={`Remove leave day on ${item.date}`}
                                >
                                    <DeleteOutlineIcon />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    );
                })}
            </Stack>
        </Paper>
    );
}
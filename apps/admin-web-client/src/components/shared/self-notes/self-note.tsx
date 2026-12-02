import { INoteRecordForResource } from '@coscrad/api-interfaces';
import { Box, Typography } from '@mui/material';

interface SelfNoteProps {
    note: INoteRecordForResource;
}

export const SelfNote = ({ note }: SelfNoteProps): JSX.Element => {
    const {
        id,
        context: { type },
        note: {
            original: { text },
        },
    } = note;

    return (
        <Box
            sx={{
                backgroundColor: 'rgb(21, 105, 94, .1)',
                mb: 1,
                p: 1,
            }}
            key={`noteid-${id}`}
        >
            <Typography variant="body1">{text}</Typography>
            <Box sx={{ fontSize: '.5em' }}>Context Type: {type}</Box>
        </Box>
    );
};

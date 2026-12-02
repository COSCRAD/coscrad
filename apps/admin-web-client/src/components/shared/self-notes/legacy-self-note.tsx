import { INoteViewModel } from '@coscrad/api-interfaces';
import { Box, Typography } from '@mui/material';
import { findOriginalMultilingualTextItem } from '../../resources/terms/term-list.container';

interface SelfNoteProps {
    note: INoteViewModel;
}

/**
 * Note, this will be the legacy component, term has the new Note Record type
 */
export const LegacySelfNote = ({ note }: SelfNoteProps): JSX.Element => {
    const { id, text, connectedResources } = note;

    const {
        context: { type },
    } = connectedResources.self;

    const originalNoteText = findOriginalMultilingualTextItem(text).text;

    return (
        <Box
            sx={{
                backgroundColor: 'rgb(21, 105, 94, .1)',
                mb: 1,
                p: 1,
            }}
            key={`noteid-${id}`}
        >
            <Typography variant="body1">{originalNoteText}</Typography>
            <Box sx={{ fontSize: '.5em' }}>Context Type: {type}</Box>
        </Box>
    );
};

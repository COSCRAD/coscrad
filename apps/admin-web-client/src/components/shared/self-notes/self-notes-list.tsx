import { useAuth0 } from '@auth0/auth0-react';
import {
    EdgeConnectionType,
    INoteViewModel,
    ResourceCompositeIdentifier,
} from '@coscrad/api-interfaces';
import { isNonEmptyObject } from '@coscrad/validation-constraints';
import { Stack, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { compositeIdentifierMatches } from '../../utils/composite-identifiers-match';
import { webOfKnowledgeApi } from '../web-of-knowledge';
import { LegacySelfNote } from './legacy-self-note';

export const SelfNotesList = (): JSX.Element => {
    console.log(`${SelfNotesList.name} rendered.`);

    const { compositeIdForSelfNotes: resourceCompositeIdentifier } = useSelector(
        (state: RootState) => state.connectionSlice
    );

    const { isAuthenticated } = useAuth0();

    // const selectNotesForResource = <T>(data: T) => {
    //     return data?.notes;
    // };

    const { data, isLoading, isError } = webOfKnowledgeApi.endpoints.fetchConnections.useQuery();

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isError) return <div>Error retrieving self notes for Resource.</div>;

    const isTargetCompositeIdentifier = compositeIdentifierMatches(resourceCompositeIdentifier);

    const selfNotes = data.entities.filter(
        ({ connectedResources, connectionType }: INoteViewModel) =>
            connectionType === EdgeConnectionType.self &&
            [connectedResources.from?.resource].some(
                (compositeIdentifier: ResourceCompositeIdentifier) =>
                    isTargetCompositeIdentifier(compositeIdentifier)
            )
    );

    return (
        <Stack sx={{ marginTop: '20px' }}>
            <Typography variant="h5">Notes about term:</Typography>
            {isNonEmptyObject(selfNotes) ? (
                selfNotes.map((note) => <LegacySelfNote key={`note-${note.id}`} note={note} />)
            ) : (
                <Typography variant="body1">There are no notes to display</Typography>
            )}
        </Stack>
    );
};

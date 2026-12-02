import { useAuth0 } from '@auth0/auth0-react';
import { ITermViewModel, ResourceType } from '@coscrad/api-interfaces';
import { isNonEmptyObject } from '@coscrad/validation-constraints';
import { Stack, Typography } from '@mui/material';
import { CreateNoteAboutResourceWithGeneralContextForm } from '../../shared/create-note-about-resource-with-general-context-form';
import { PresentFormWithOptionalGeneratedId } from '../../shared/present-form-with-optional-generated-id';
import { SelfNote } from '../../shared/self-notes/self-note';
import { termApi } from './store';

type NotesAboutTermProps = {
    termId: string;
};

export const NotesAboutTerm = ({ termId }: NotesAboutTermProps): JSX.Element => {
    console.log(`${NotesAboutTerm.name} rendered.`);

    const { isAuthenticated } = useAuth0();

    const selectNotesForTerm = (data: ITermViewModel) => {
        return data?.notes;
    };

    const { notesForTerm, isLoading, isError } = termApi.endpoints.fetchTermById.useQuery(termId, {
        selectFromResult: ({ data, isLoading, isError }) => ({
            notesForTerm: selectNotesForTerm(data),
            isLoading,
            isError,
        }),
    });

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isError) return <div>Error retrieving notes for term.</div>;

    return (
        <>
            <Stack sx={{ marginTop: '20px' }}>
                {isNonEmptyObject(notesForTerm) ? (
                    <>
                        <Typography variant="h5">Notes about term:</Typography>
                        {Object.values(notesForTerm).map((note) => (
                            <SelfNote key={`note-${note.id}`} note={note} />
                        ))}
                    </>
                ) : null}
            </Stack>
            {isAuthenticated ? (
                <PresentFormWithOptionalGeneratedId
                    form={CreateNoteAboutResourceWithGeneralContextForm}
                    context={{
                        resourceId: termId,
                        resourceType: ResourceType.term,
                        buttonLabel: 'ADD NOTE',
                    }}
                />
            ) : null}
        </>
    );
};

import { useAuth0 } from '@auth0/auth0-react';
import { AggregateType, LanguageCode, ResourceType } from '@coscrad/api-interfaces';
import { Box, Button, Stack, TextField } from '@mui/material';
import { useState } from 'react';
import { LanguageSelect } from './language-select';
import { useExecuteEdgeConnectionCommandMutation } from './web-of-knowledge';

interface CreateNoteAboutResourceFormProps {
    context: {
        resourceType: ResourceType;
        resourceId: string;
        buttonLabel: string;
    };
    generatedId: string;
    onClose: () => void;
}

export const CreateNoteAboutResourceWithGeneralContextForm = ({
    generatedId,
    context,
    onClose,
}: CreateNoteAboutResourceFormProps): JSX.Element => {
    const { resourceId, resourceType, buttonLabel } = context;

    const [text, setText] = useState('');

    const [languageCode, setLanguageCode] = useState<LanguageCode>();

    const [
        executeCreateConnectionCommand,
        { isLoading: isRequestInProgress, isError: isCommandError },
    ] = useExecuteEdgeConnectionCommandMutation();

    const { isAuthenticated } = useAuth0();

    if (!isAuthenticated) return <div>Form Unavailable</div>;

    if (isRequestInProgress) {
        return <div>Processing Command Request...</div>;
    }

    if (isCommandError) return <div>Error Processing Command Request.</div>;

    const isDisabled = text.length === 0 || !Object.values(LanguageCode).includes(languageCode);

    const handleSubmit = async (event) => {
        event.preventDefault(); // Prevent browser refresh

        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
        }

        console.log(
            'Form sent to server:',
            text,
            languageCode,
            `${resourceType}/${resourceId}`,
            `generatedId: ${generatedId}`
        );

        executeCreateConnectionCommand({
            commandFsa: {
                type: 'CREATE_NOTE_ABOUT_RESOURCE',
                payload: {
                    aggregateCompositeIdentifier: {
                        type: AggregateType.note,
                        id: generatedId,
                    },
                    resourceCompositeIdentifier: {
                        type: resourceType,
                        id: resourceId,
                    },
                    text: text,
                    languageCode: languageCode,
                    resourceContext: { type: 'general' },
                },
            },
        });

        setTimeout(() => {
            executeCreateConnectionCommand({
                commandFsa: {
                    type: 'PUBLISH_EDGE',
                    payload: {
                        aggregateCompositeIdentifier: {
                            type: AggregateType.note,
                            id: generatedId,
                        },
                    },
                },
            });
        }, 600);

        onClose();
    };

    return (
        <Box component="form" noValidate onSubmit={handleSubmit} sx={{ width: '95%' }}>
            <div data-testid="create-note-for-resource-form" />
            <Stack>
                <TextField
                    data-testid={`text:note`}
                    multiline
                    rows={4}
                    onChange={(e) => {
                        setText(e.target.value);
                    }}
                ></TextField>
                <LanguageSelect
                    onSelectLanguage={(newLanguageCode: LanguageCode) => {
                        setLanguageCode(newLanguageCode);
                    }}
                />
                <Button
                    data-testid={`submit-note`}
                    variant="contained"
                    disabled={isDisabled}
                    type="submit"
                >
                    {buttonLabel}
                </Button>
            </Stack>
        </Box>
    );
};

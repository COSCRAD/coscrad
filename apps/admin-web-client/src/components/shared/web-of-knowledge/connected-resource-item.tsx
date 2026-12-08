import {
    IDetailQueryResult,
    INoteViewModel,
    ResourceCompositeIdentifier,
    ResourceType,
    WithTags,
} from '@coscrad/api-interfaces';
import { isNullOrUndefined } from '@coscrad/validation-constraints';
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material/';
import { Accordion, AccordionDetails, AccordionSummary, Typography } from '@mui/material';
import { Box } from '@mui/system';
import { thumbnailCategorizableDetailPresenterFactory } from '../../resources/factories/thumbnail-categorizable-detail-presenter-factory';
import { findOriginalMultilingualTextItem } from '../../resources/terms/term-list.container';

interface ConnectedResourceItemProps {
    connection: IDetailQueryResult<WithTags<INoteViewModel>>;
    compositeIdForConnections: ResourceCompositeIdentifier;
}

export const ConnectedResourceItem = ({
    connection,
    compositeIdForConnections,
}: ConnectedResourceItemProps): JSX.Element => {
    const {
        text,
        connectedResources: { from, to },
    } = connection;

    const originalTextItem = findOriginalMultilingualTextItem(text);

    const connectedResourceCompositeIdentifier =
        from.resource.id === compositeIdForConnections.id ? to : from;

    const {
        resource: { id, type },
    } = connectedResourceCompositeIdentifier;

    const ThumbnailDetailPresenter = !isNullOrUndefined(connectedResourceCompositeIdentifier)
        ? thumbnailCategorizableDetailPresenterFactory(type as ResourceType)
        : null;

    return (
        <Box
            sx={{
                border: '1px solid #ddd',
                mb: 3,
                p: 2,
            }}
        >
            <ThumbnailDetailPresenter id={id} shouldDisplayActionButtons={['navigation']} />
            <Accordion
                elevation={0}
                disableGutters
                sx={{
                    '&::before': {
                        display: 'none',
                    },
                }}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    data-testid={`connection-panel-note-id-${id}`}
                    sx={{ height: '10px', p: 0 }}
                >
                    <Typography variant="h5">Note</Typography>
                </AccordionSummary>
                <AccordionDetails data-testid="multilingual-text-translations">
                    <Typography
                        variant="body1"
                        sx={{
                            backgroundColor: 'rgb(21, 105, 94, .1)',
                            mb: 1,
                            p: 1,
                            pl: 5,
                        }}
                    >
                        {originalTextItem.text}
                    </Typography>
                </AccordionDetails>
            </Accordion>
        </Box>
    );
};

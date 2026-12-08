import { ResourceType } from '@coscrad/api-interfaces';
import { isNullOrUndefined } from '@coscrad/validation-constraints';
import { Grid, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { CreateConnectionIcon } from '../../button-icons/create-connection-icon-svg';
import { thumbnailCategorizableDetailPresenterFactory } from '../../resources/factories/thumbnail-categorizable-detail-presenter-factory';
import { CreateConnectionWithNoteForm } from '../web-of-knowledge/create-connection-with-note-form';

export const CreateConnectionTool = (): JSX.Element => {
    const {
        newConnectionMembers: { from, to },
    } = useSelector((state: RootState) => state.connectionSlice);

    const FromThumbnailDetailPresenter = !isNullOrUndefined(from)
        ? thumbnailCategorizableDetailPresenterFactory(from.type as ResourceType)
        : null;

    const ToThumbnailDetailPresenter = !isNullOrUndefined(to)
        ? thumbnailCategorizableDetailPresenterFactory(to.type as ResourceType)
        : null;

    return (
        <Grid container spacing={2}>
            <Grid item xs={6}>
                {!isNullOrUndefined(from) ? (
                    <FromThumbnailDetailPresenter
                        id={from.id}
                        shouldDisplayActionButtons={['none']}
                    />
                ) : null}
            </Grid>
            <Grid item xs={6}>
                {!isNullOrUndefined(to) ? (
                    <ToThumbnailDetailPresenter id={to.id} shouldDisplayActionButtons={['none']} />
                ) : (
                    <Typography variant="h5" sx={{ mb: 0 }}>
                        Now browse to a new resource and then click its Create Connection
                        <Typography
                            variant="body1"
                            sx={{
                                display: 'inline',
                                fontSize: '20px',
                                color: '#A40011',
                                ml: 1,
                                mr: 1,
                            }}
                        >
                            <CreateConnectionIcon sx={{ fontSize: 20 }} />
                        </Typography>
                        button.
                    </Typography>
                )}
            </Grid>
            <Grid item xs={12}>
                {!isNullOrUndefined(to) ? (
                    <CreateConnectionWithNoteForm from={from} to={to} />
                ) : null}
            </Grid>
        </Grid>
    );
};

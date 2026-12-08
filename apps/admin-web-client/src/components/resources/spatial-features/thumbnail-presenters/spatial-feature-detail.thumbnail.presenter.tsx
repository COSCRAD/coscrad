import { useAuth0 } from '@auth0/auth0-react';
import { AggregateType, ResourceCompositeIdentifier, ResourceType } from '@coscrad/api-interfaces';
import { isNullOrUndefined } from '@coscrad/validation-constraints';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import HubIcon from '@mui/icons-material/Hub';
import InfoIcon from '@mui/icons-material/Info';
import NoteIcon from '@mui/icons-material/Note';
import { Box, Grid, IconButton, styled, Tooltip, Typography } from '@mui/material';
import { PointTuple } from 'leaflet';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { CreateConnectionIcon } from '../../../button-icons/create-connection-icon-svg';
import { buildDataAttributeForAggregateDetailComponent } from '../../../shared/build-data-attribute-for-aggregate-detail-component';
import {
    setDrawerTitle,
    toggleDrawerExpansion,
    toggleOpenDrawerLocation,
} from '../../../shared/drawers/store';
import { SinglePropertyPresenter } from '../../../shared/single-property-presenter';
import {
    selectIsCreateConnectionOpen,
    selectIsResourceConnectionsOpen,
    selectIsSelfNotesOpen,
    selectUserSelectedFromMemberId,
    setCompositeIdForConnections,
    setCompositeIdForSelfNotes,
    setFromResource,
    setToResource,
} from '../../../shared/store';
import { ActionButtons } from '../../factories/thumbnail-categorizable-detail-presenter-factory';
import { getOriginalTextItem } from '../../terms/term-detail.page';
import { spatialFeatureApi } from '../store/spatial-feature.api';

const StyledPlaceIcon = styled('img')({
    width: '60px',
});

interface SpatialFeatureDetailThumbnailPresenterProps {
    id: string;
    shouldDisplayActionButtons: ActionButtons[];
}

export const SpatialFeatureDetailThumbnailPresenter = ({
    id,
    shouldDisplayActionButtons,
}: SpatialFeatureDetailThumbnailPresenterProps): JSX.Element => {
    const { isAuthenticated } = useAuth0();

    const dispatch = useDispatch();

    const isCreateConnectionOpen: boolean = useSelector(selectIsCreateConnectionOpen);

    const isResourceConnectionsOpen: boolean = useSelector(selectIsResourceConnectionsOpen);

    const isResourceSelfNotesOpen: boolean = useSelector(selectIsSelfNotesOpen);

    const selectedFromMemberId: string = useSelector(selectUserSelectedFromMemberId);

    /**
     * Using useQuery to re-fetch by id so that this presenter can be
     * used flexibly in different contexts.  Should be fixed with a better
     * pattern
     */
    const { geometry, properties, isLoading, isError } =
        spatialFeatureApi.endpoints.fetchSpatialFeatureById.useQuery(id, {
            skip: !id,
            selectFromResult: (result) => ({
                geometry: result.data?.geometry,
                properties: result.data?.properties,
                isLoading: result.isLoading,
                isError: result.isError,
            }),
        });

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isError) return <div>Error retrieving place geometry.</div>;

    if (isNullOrUndefined(geometry) || isNullOrUndefined(properties))
        return <div>Geometry or Properties not loaded</div>;

    const { name, description } = properties;

    const originalName = getOriginalTextItem(name);

    const imageUrl = 'https://kaaltsidakah.net/raven/Map/Previews/XK-Xuuya-Preview.png';

    const { type: geometryType, coordinates } = geometry;

    const [lat, lng] = coordinates as unknown as PointTuple;

    const resourceConnectionCompositeIdentifier: ResourceCompositeIdentifier = {
        id,
        type: ResourceType.spatialFeature,
    };

    const handleCreateConnectionButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();

        console.log('handleCreateConnectionButtonClick of spatialthumb', {
            isCreateConnectionOpen,
        });

        console.log({ selectedFromMemberId });

        if (isResourceConnectionsOpen || isResourceSelfNotesOpen) {
            console.log('A drawer is open');

            return;
        }

        if (!isCreateConnectionOpen) {
            console.log('handleCreateConnectionButtonClick - isCreateConnectionOpen is false');

            dispatch(toggleOpenDrawerLocation('bottom'));

            dispatch(toggleDrawerExpansion('expandedMid'));

            dispatch(setDrawerTitle('Create Connection'));

            dispatch(setFromResource(resourceConnectionCompositeIdentifier));
        } else if (!isNullOrUndefined(selectedFromMemberId) && id !== selectedFromMemberId) {
            dispatch(toggleDrawerExpansion('expandedLarge'));

            dispatch(setToResource(resourceConnectionCompositeIdentifier));
        }
    };

    const handleListConnectionsButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();

        if (isCreateConnectionOpen || isResourceConnectionsOpen || isResourceSelfNotesOpen) {
            console.log('A drawer is open');

            return;
        }

        dispatch(toggleOpenDrawerLocation('right'));

        dispatch(setDrawerTitle(`Connections for ${ResourceType.spatialFeature}/${id}`));

        dispatch(setCompositeIdForConnections(resourceConnectionCompositeIdentifier));
    };

    const handleSelfNotesButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();

        if (isCreateConnectionOpen || isResourceConnectionsOpen || isResourceSelfNotesOpen) {
            console.log('A drawer is open');

            return;
        }

        dispatch(toggleOpenDrawerLocation('bottom'));

        dispatch(toggleDrawerExpansion('expandedMid'));

        dispatch(setDrawerTitle(`Notes for ${ResourceType.spatialFeature}/${id}`));

        dispatch(setCompositeIdForSelfNotes(resourceConnectionCompositeIdentifier));
    };

    return (
        <Grid container spacing={0}>
            <Grid item xs={3}>
                <div
                    data-testid={buildDataAttributeForAggregateDetailComponent(
                        AggregateType.spatialFeature,
                        id
                    )}
                />
                {/* Preview will eventually include images taken from video or photos, etc. */}
                <StyledPlaceIcon src={imageUrl} alt={`Spatial Feature ${id}`} />
            </Grid>
            <Grid item xs={9}>
                <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
                    <Typography variant="h4" sx={{ mr: 1 }}>
                        {originalName.text}
                    </Typography>
                    <IconButton sx={{ mt: -1 }}>
                        <Tooltip title={`ID: ${id}`}>
                            <InfoIcon />
                        </Tooltip>
                    </IconButton>
                </Box>
                <Typography variant="h5">Spatial Feature</Typography>
                <SinglePropertyPresenter display="Description" value={description.items[0].text} />
                <SinglePropertyPresenter display="Feature Type" value={geometryType} />
                <SinglePropertyPresenter display="Lat" value={lat} />
                <SinglePropertyPresenter display="Long" value={lng} />
            </Grid>
            {/* need to distinguish between connection buttons and link to full record */}
            {!shouldDisplayActionButtons.includes('none') ? (
                <Grid item xs={12} container sx={{ justifyContent: 'flex-end' }}>
                    {shouldDisplayActionButtons.includes('userActions') ? (
                        <>
                            <Box sx={{ pl: 1 }}>
                                <Tooltip title="View Notes">
                                    <IconButton
                                        aria-label="navigate to notes"
                                        sx={{ ml: 0.5 }}
                                        onClick={handleSelfNotesButtonClick}
                                    >
                                        <NoteIcon sx={{ fontSize: '20px' }} />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                            {isAuthenticated ? (
                                <Box sx={{ pl: 1 }}>
                                    <Tooltip title="Create Connection">
                                        <IconButton
                                            onClick={handleCreateConnectionButtonClick}
                                            aria-label="Create Connection"
                                            sx={{ ml: 0.5 }}
                                        >
                                            <CreateConnectionIcon sx={{ fontSize: 20 }} />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            ) : null}

                            <Box sx={{ pl: 1 }}>
                                <Tooltip title="View Connections">
                                    <IconButton
                                        aria-label="view resource connections"
                                        sx={{ ml: 0.5 }}
                                        onClick={handleListConnectionsButtonClick}
                                    >
                                        <HubIcon sx={{ fontSize: '20px' }} />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </>
                    ) : null}
                    {shouldDisplayActionButtons.includes('navigation') ? (
                        <Box sx={{ pl: 1 }}>
                            <Tooltip title="View Full Record">
                                <Link
                                    onClick={() => dispatch(toggleOpenDrawerLocation(null))}
                                    to={`/spatialFeatures/${id}`}
                                >
                                    <IconButton aria-label="navigate to resource" sx={{ ml: 0.5 }}>
                                        <ArrowForwardIosIcon sx={{ fontSize: '20px' }} />
                                    </IconButton>
                                </Link>
                            </Tooltip>
                        </Box>
                    ) : null}
                </Grid>
            ) : null}
        </Grid>
    );
};

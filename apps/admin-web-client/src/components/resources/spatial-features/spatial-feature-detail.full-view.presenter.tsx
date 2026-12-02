import { useAuth0 } from '@auth0/auth0-react';
import {
    AggregateType,
    GeometricFeatureType,
    ResourceCompositeIdentifier,
    ResourceType,
} from '@coscrad/api-interfaces';
import { isNullOrUndefined } from '@coscrad/validation-constraints';
import ArrowBackIosIcon from '@mui/icons-material/ArrowBackIos';
import HubIcon from '@mui/icons-material/Hub';
import NoteIcon from '@mui/icons-material/Note';
import { Box, Grid, IconButton, styled, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { CreateConnectionIcon } from '../../button-icons/create-connection-icon-svg';
import { buildDataAttributeForAggregateDetailComponent } from '../../shared/build-data-attribute-for-aggregate-detail-component';
import { CreateNoteAboutResourceWithGeneralContextForm } from '../../shared/create-note-about-resource-with-general-context-form';
import {
    setDrawerTitle,
    toggleDrawerExpansion,
    toggleOpenDrawerLocation,
} from '../../shared/drawers/store';
import { PresentFormWithOptionalGeneratedId } from '../../shared/present-form-with-optional-generated-id';
import { SinglePropertyPresenter } from '../../shared/single-property-presenter';
import {
    selectedUserSelectedFromMemberId,
    selectIsCreateConnectionOpen,
    selectIsResourceConnectionsOpen,
    selectIsSelfNotesOpen,
    setCompositeIdForConnections,
    setCompositeIdForSelfNotes,
    setFromResource,
    setToResource,
} from '../../shared/store';
import { FunctionalComponent } from '../../shared/types';
import { getOriginalTextItem } from '../terms/term-detail.page';
import { CoscradLeafletMap } from './leaflet';
import { useFetchSpatialFeaturesQuery } from './store/spatial-feature.api';
import { PointTextPresenter } from './thumbnail-presenters/point-text-presenter';
import { Position2D } from './types';

const defaultSpatialFeatureIconUrl =
    'https://kaaltsidakah.net/raven/Map/Previews/XK-Xuuya-Preview.png';

const CoscradMapDetailContainer = styled(Box)({
    marginBottom: '20px',
});

interface HasCoordinates<T = unknown> {
    coordinates: T;
}

const lookupTable: { [K in GeometricFeatureType]: FunctionalComponent<HasCoordinates> } = {
    [GeometricFeatureType.point]: PointTextPresenter,
};

const StyledPlaceIcon = styled('img')({
    width: '80%',
    marginLeft: '10%',
});

export const SpatialFeatureDetailFullViewPresenter = (): JSX.Element => {
    const { isAuthenticated } = useAuth0();

    const navigate = useNavigate();

    const href = `/spatialFeatures`;

    const { id } = useParams();

    const dispatch = useDispatch();

    const isCreateConnectionOpen: boolean = useSelector(selectIsCreateConnectionOpen);

    const isResourceConnectionsOpen: boolean = useSelector(selectIsResourceConnectionsOpen);

    const isResourceSelfNotesOpen: boolean = useSelector(selectIsSelfNotesOpen);

    const selectedFromMemberId: string = useSelector(selectedUserSelectedFromMemberId);

    const [selectedSpatialFeatureId, setSelectedSpatialFeatureId] = useState<string>(null);

    const { spatialFeature, isLoading, isError } = useFetchSpatialFeaturesQuery(undefined, {
        selectFromResult: ({ data, isLoading, isError }) => ({
            spatialFeature: data?.entities.find((item) => item.id === id),
            isLoading,
            isError,
        }),
    });

    if (isLoading || !spatialFeature) {
        return <div>Loading...</div>;
    }

    if (isError) return <div>Error retrieving spatial feature.</div>;

    const { geometry, properties } = spatialFeature;

    if (!geometry) {
        throw new Error(`Spatial Feature: ${id} is missing geometry definition`);
    }

    if (!properties) {
        throw new Error(`Spatial Feature: ${id} is missing its properties`);
    }

    const { name, description, imageUrl } = properties;

    const originalName = getOriginalTextItem(name);

    const originalDescription = getOriginalTextItem(description);

    const { type: geometryType, coordinates } = geometry;

    const CoordinatesTextPresenter = lookupTable[geometryType];

    const imageUrlForPresenter = isNullOrUndefined(imageUrl)
        ? defaultSpatialFeatureIconUrl
        : imageUrl;

    const initialZoom = 9;

    const initialCentre = coordinates as unknown as Position2D;

    const mapHeightVH = 40;

    if (isNullOrUndefined(CoordinatesTextPresenter)) {
        throw new Error(
            `There is no coordinates text presenter registered for coordinates of geometry type: ${geometryType}`
        );
    }

    const resourceConnectionCompositeIdentifier: ResourceCompositeIdentifier = {
        id,
        type: ResourceType.spatialFeature,
    };

    const handleCreateConnectionButtonClick = () => {
        console.log('connection button click');

        if (isResourceConnectionsOpen || isResourceSelfNotesOpen) {
            console.log('A drawer is open');

            return;
        }

        if (!isCreateConnectionOpen) {
            dispatch(setFromResource(resourceConnectionCompositeIdentifier));

            dispatch(toggleOpenDrawerLocation('bottom'));

            dispatch(toggleDrawerExpansion('expandedMid'));

            dispatch(setDrawerTitle('Create Connection'));
        } else if (!isNullOrUndefined(selectedFromMemberId) && id !== selectedFromMemberId) {
            dispatch(setToResource(resourceConnectionCompositeIdentifier));

            dispatch(toggleOpenDrawerLocation('bottom'));

            dispatch(toggleDrawerExpansion('expandedLarge'));
        }
    };

    const handleListConnectionsButtonClick = () => {
        if (isCreateConnectionOpen || isResourceConnectionsOpen || isResourceSelfNotesOpen) {
            console.log('A drawer is open');

            return;
        }

        dispatch(setCompositeIdForConnections(resourceConnectionCompositeIdentifier));

        dispatch(toggleOpenDrawerLocation('right'));

        dispatch(setDrawerTitle(`Connections for ${ResourceType.spatialFeature}/${id}`));
    };

    const handleSelfNotesButtonClick = () => {
        if (isCreateConnectionOpen || isResourceConnectionsOpen || isResourceSelfNotesOpen) {
            console.log('A drawer is open');

            return;
        }

        dispatch(setCompositeIdForSelfNotes(resourceConnectionCompositeIdentifier));

        dispatch(toggleOpenDrawerLocation('bottom'));

        dispatch(setDrawerTitle(`Notes for ${ResourceType.spatialFeature}/${id}`));
    };

    return (
        <>
            <CoscradMapDetailContainer>
                <CoscradLeafletMap
                    spatialFeatures={[spatialFeature]}
                    initialZoom={initialZoom}
                    initialCentre={initialCentre}
                    mapHeightVH={mapHeightVH}
                    onSpatialFeatureSelected={(id: string) => setSelectedSpatialFeatureId(id)}
                    selectedSpatialFeatureId={selectedSpatialFeatureId}
                    setSelectedSpatialFeatureId={setSelectedSpatialFeatureId}
                    isFetchingSpatialFeatures={isLoading}
                />
            </CoscradMapDetailContainer>
            <div
                data-testid={buildDataAttributeForAggregateDetailComponent(
                    AggregateType.spatialFeature,
                    id
                )}
            />
            <Grid container spacing={0}>
                <Grid item xs={3} sx={{ display: 'flex', alignItems: 'flex-start' }}>
                    {/* Preview will eventually include images taken from video or photos, etc. */}
                    <StyledPlaceIcon src={imageUrlForPresenter} alt={`Spatial Feature ${id}`} />
                </Grid>
                <Grid item xs={9}>
                    <Typography variant="h5">{originalName.text}</Typography>
                    <SinglePropertyPresenter display="ID" value={id} />
                    <SinglePropertyPresenter
                        display="Description"
                        value={originalDescription.text}
                    />
                    <SinglePropertyPresenter display="Feature Type" value={geometryType} />
                    <CoordinatesTextPresenter coordinates={coordinates} />
                    <Box sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                        <IconButton onClick={() => navigate(href)} aria-label="back">
                            <ArrowBackIosIcon />
                        </IconButton>
                        {isAuthenticated ? (
                            <PresentFormWithOptionalGeneratedId
                                form={CreateNoteAboutResourceWithGeneralContextForm}
                                context={{
                                    resourceId: id,
                                    resourceType: ResourceType.spatialFeature,
                                    buttonLabel: 'ADD NOTE',
                                }}
                            />
                        ) : null}
                        <Box sx={{ pl: 1 }}>
                            <Tooltip title="View Notes">
                                <IconButton
                                    aria-label="navigate to notes"
                                    sx={{ ml: 0.5 }}
                                    onClick={() => handleSelfNotesButtonClick()}
                                >
                                    <NoteIcon sx={{ fontSize: '20px' }} />
                                </IconButton>
                            </Tooltip>
                        </Box>
                        {isAuthenticated ? (
                            <Box sx={{ pl: 1 }}>
                                <Tooltip title="Create Connection">
                                    <IconButton
                                        onClick={() => handleCreateConnectionButtonClick()}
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
                                    onClick={() => handleListConnectionsButtonClick()}
                                >
                                    <HubIcon sx={{ fontSize: '20px' }} />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>
                </Grid>
            </Grid>
        </>
    );
};

import { isNullOrUndefined } from '@coscrad/validation-constraints';
import { Box, Button, Typography } from '@mui/material';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { Marker as ReactLeafletMarker } from 'react-leaflet';
import { SinglePropertyPresenter } from '../../shared/single-property-presenter';
import { CreatePointForm } from './create-point-form';
import { CoscradLeafletPopup } from './leaflet/coscrad-leaflet-map';

type NewPointLeafletMarkerProps = {
    markerId: string;
    position?: L.LatLng;
    handleCancelNewPointMarker?: (id) => void;
    setSelectedSpatialFeatureId?: (id: string) => void;
    isInteractingWithPopup: React.MutableRefObject<boolean>;
};

export const NewPointLeafletMarker = ({
    markerId,
    position,
    handleCancelNewPointMarker,
    setSelectedSpatialFeatureId,
    isInteractingWithPopup,
}: NewPointLeafletMarkerProps): JSX.Element => {
    const elRef = useRef(null);

    const popupContentRef = useRef(null);

    const actionLabel = 'ADD NEW PLACE';

    const [isFormOpen, setIsFormOpen] = useState(false);

    useEffect(() => {
        if (elRef.current) {
            elRef.current.openPopup();
        }

        if (popupContentRef.current) {
            L.DomEvent.disableClickPropagation(popupContentRef.current);
        }
    }, []);

    if (isNullOrUndefined(position)) return null;

    const handleAddNewPlacePointButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();

        console.log('add new place click');
    };

    const toggleForm = () => {
        if (isFormOpen) {
            setIsFormOpen(false);
        } else {
            setIsFormOpen(true);
        }
    };

    return (
        <ReactLeafletMarker
            ref={elRef}
            key={'new-spatial-feature-marker'}
            position={position}
            eventHandlers={{
                add: (e) => {
                    const newPointMarkerToAdd = e.target;

                    const leafletMapInstance = newPointMarkerToAdd._map;

                    leafletMapInstance.flyTo(
                        newPointMarkerToAdd.getLatLng(),
                        leafletMapInstance.getZoom(),
                        {
                            animate: true,
                            duration: 0.8, // Duration of the animation in seconds
                        }
                    );
                },
            }}
        >
            <CoscradLeafletPopup
                closeOnClick={false}
                eventHandlers={{
                    remove: (e) => {
                        const mouseEvent = e as any;

                        if (mouseEvent.originalEvent) {
                            L.DomEvent.stopPropagation(mouseEvent.originalEvent);
                        }

                        handleCancelNewPointMarker(markerId);
                    },
                }}
            >
                <Box
                    onPointerDownCapture={() => {
                        isInteractingWithPopup.current = true;
                    }}
                    onMouseDownCapture={() => {
                        isInteractingWithPopup.current = true;

                        // setTimeout(() => {
                        //     isInteractingWithPopup.current = false;
                        // }, 0);
                    }}
                >
                    <Typography variant="h5">Dropped Pin</Typography>
                    <SinglePropertyPresenter display="Latitude" value={position.lat} />
                    <SinglePropertyPresenter display="Longitude" value={position.lng} />
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: '100%',
                        }}
                    >
                        {!isFormOpen ? (
                            <Button onClick={toggleForm}>{actionLabel}</Button>
                        ) : (
                            <CreatePointForm
                                coordinates={position}
                                setSelectedSpatialFeatureId={setSelectedSpatialFeatureId}
                                setIsFormOpen={setIsFormOpen}
                            />
                        )}
                    </Box>
                </Box>
            </CoscradLeafletPopup>
        </ReactLeafletMarker>
    );
};

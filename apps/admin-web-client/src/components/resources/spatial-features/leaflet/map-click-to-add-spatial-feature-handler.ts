import { useMapEvents } from 'react-leaflet';

export const MapClickToAddSpatialFeatureHandler = ({
    onMapClick,
    isSetPlaceMarkerMode,
    isInteractingWithPopup,
}) => {
    useMapEvents({
        click(e) {
            if (isSetPlaceMarkerMode) {
                if (isInteractingWithPopup.current) {
                    isInteractingWithPopup.current = false;
                    console.log('isInteracting');

                    return;
                }
                const target = e.originalEvent.target as HTMLElement | null;

                if (
                    target instanceof Element &&
                    (target.closest('.leaflet-popup') || target.closest('.leaflet-control'))
                ) {
                    return;
                }

                const { lat, lng } = e.latlng;

                onMapClick(e.latlng);

                console.log(`Map clicked at coordinates: ${lat}, ${lng}`);
            }
        },
    });

    return null;
};

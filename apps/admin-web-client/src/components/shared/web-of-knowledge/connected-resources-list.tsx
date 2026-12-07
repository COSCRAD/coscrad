import {
    EdgeConnectionType,
    INoteViewModel,
    ResourceCompositeIdentifier,
} from '@coscrad/api-interfaces';
import { Stack, Typography } from '@mui/material';
import { useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { compositeIdentifierMatches } from '../../utils/composite-identifiers-match';
import { ConnectedResourceItem } from './connected-resource-item';
import { webOfKnowledgeApi } from './store/web-of-knowledge.api';

export const ConnectedResourcesList = (): JSX.Element => {
    const { compositeIdForConnections: resourceCompositeIdentifier } = useSelector(
        (state: RootState) => state.connectionSlice
    );

    const { data, isLoading, isError } = webOfKnowledgeApi.endpoints.fetchConnections.useQuery();

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isError) return <div>Error retrieving resource connections.</div>;

    const isTargetCompositeIdentifier = compositeIdentifierMatches(resourceCompositeIdentifier);

    const connections = data.entities.filter(
        ({ connectedResources, connectionType }: INoteViewModel) =>
            connectionType === EdgeConnectionType.dual &&
            [connectedResources.from?.resource, connectedResources.to?.resource].some(
                (compositeIdentifier: ResourceCompositeIdentifier) =>
                    isTargetCompositeIdentifier(compositeIdentifier)
            )
    );

    return (
        <Stack sx={{ marginTop: '20px' }}>
            {connections.length > 0 ? (
                connections.map((connection) => (
                    <ConnectedResourceItem
                        key={`connection-${connection.id}`}
                        connection={connection}
                        compositeIdForConnections={resourceCompositeIdentifier}
                    />
                ))
            ) : (
                <Typography variant="h5" sx={{ m: 7 }}>
                    There are no connections to display
                </Typography>
            )}
        </Stack>
    );
};

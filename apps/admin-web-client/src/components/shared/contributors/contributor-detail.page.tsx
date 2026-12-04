import InfoIcon from '@mui/icons-material/Info';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import { useParams } from 'react-router-dom';
import { PageContentLayout } from '../page-content-layout';
import { useFetchContributorsByIdQuery } from './store';

export const ContributorDetailPage = (): JSX.Element => {
    const { id } = useParams();

    const { data, isLoading, isError } = useFetchContributorsByIdQuery(id);

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isError) return <div>Error retrieving spatial feature.</div>;

    const { fullName, shortBio } = data;

    return (
        <PageContentLayout>
            <Box>
                <Box sx={{ display: 'inline-flex', alignItems: 'center' }}>
                    <Typography variant="h4">{fullName}</Typography>
                    <IconButton>
                        <Tooltip title={`ID: ${id}`}>
                            <InfoIcon />
                        </Tooltip>
                    </IconButton>
                </Box>
                <Typography variant="body1">{shortBio}</Typography>
            </Box>
        </PageContentLayout>
    );
};

import { Close as CloseIcon } from '@mui/icons-material';
import { Box, Divider, Drawer, IconButton, Tooltip, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { closeConnections, selectIsResourceConnectionsOpen } from '../store';
import { ConnectedResourcesList } from '../web-of-knowledge/connected-resources-list';
import { toggleOpenDrawerLocation } from './store/drawer.slice';

export const RightSideDrawer = () => {
    const dispatch = useDispatch();

    const drawerRef = useRef(null);

    const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

    const { openDrawerLocation, drawerTitle } = useSelector(
        (state: RootState) => state.drawerSlice
    );

    const isResourceConnectionsOpen: boolean = useSelector(selectIsResourceConnectionsOpen);

    // console.log({ isResourceConnectionsOpen });

    useEffect(() => {
        console.log({ openDrawerLocationRightside: openDrawerLocation });

        if (openDrawerLocation === 'right') {
            setIsDrawerOpen(true);
        } else {
            setIsDrawerOpen(false);
        }

        if (isDrawerOpen && drawerRef.current) {
            console.log('giving drawer focus');

            drawerRef.current.focus();
        }
    }, [isDrawerOpen, setIsDrawerOpen, openDrawerLocation]);

    const handleDrawerCloseButtonClick = () => {
        // eslint-disable-next-line no-restricted-globals
        dispatch(toggleOpenDrawerLocation(null));

        dispatch(closeConnections());

        setIsDrawerOpen(false);
    };

    return (
        <Drawer
            PaperProps={{
                sx: {
                    minWidth: '25em',
                    margin: 'auto',
                    p: 1,
                },
            }}
            anchor="right"
            open={isDrawerOpen}
            variant="persistent"
        >
            <>
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                    <Tooltip title="Close Connections Panel">
                        <IconButton
                            data-testid="close-connections-drawer-button"
                            onClick={handleDrawerCloseButtonClick}
                        >
                            <CloseIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                    <Box sx={{ mb: 2, ml: 2 }}>
                        <Typography variant="h4" sx={{ mb: 0 }}>
                            {drawerTitle}
                        </Typography>
                    </Box>
                </Box>
                <Divider variant="fullWidth" sx={{ mb: 3 }} />
                {isResourceConnectionsOpen ? <ConnectedResourcesList /> : null}
            </>
        </Drawer>
    );
};

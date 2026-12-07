import { isNullOrUndefined } from '@coscrad/validation-constraints';
import {
    Close as CloseIcon,
    ExpandLess as ExpandLessIcon,
    ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import {
    Box,
    ClickAwayListener,
    Divider,
    Drawer,
    IconButton,
    Tooltip,
    Typography,
} from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../../store';
import { BlinkingStatusDot } from '../blinking-badge/blinking-status-dot';
import { SelfNotesList } from '../self-notes';
import {
    closeConnections,
    selectIsCreateConnectionOpen,
    selectIsSelfNotesOpen,
    selectUserSelectedToMemberId,
} from '../store';
import { CreateConnectionTool } from '../web-of-knowledge';
import {
    BOTTOM_DRAWER_HEIGHT_HIGH,
    BOTTOM_DRAWER_HEIGHT_LOW,
    BOTTOM_DRAWER_HEIGHT_MID,
} from './constants';
import { toggleDrawerExpansion, toggleOpenDrawerLocation } from './store/drawer.slice';

export const BottomDrawer = (): JSX.Element => {
    const dispatch = useDispatch();

    const drawerRef = useRef(null);

    const [drawerHeight, setDrawerHeight] = useState<number>(BOTTOM_DRAWER_HEIGHT_LOW);

    const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

    const { openDrawerLocation, bottomDrawerExpansionHeight, drawerTitle } = useSelector(
        (state: RootState) => state.drawerSlice
    );

    const isCreateConnectionOpen: boolean = useSelector(selectIsCreateConnectionOpen);

    const selectedToMemberId: string = useSelector(selectUserSelectedToMemberId);

    const isResourceSelfNotesOpen: boolean = useSelector(selectIsSelfNotesOpen);

    const toggleDrawerHeight = () => {
        console.log('toggleDrawerHeight', bottomDrawerExpansionHeight);

        if (
            bottomDrawerExpansionHeight === 'expandedLarge' ||
            bottomDrawerExpansionHeight === 'expandedMid'
        ) {
            dispatch(toggleDrawerExpansion('expandedSmall'));
            // Where to move this to?
            // } else if (isNullOrUndefined(to?.id)) {
            //     dispatch(
            //         toggleDrawerExpansion('expandedMid')
            //     );
        } else {
            dispatch(toggleDrawerExpansion('expandedLarge'));
        }
    };

    useEffect(() => {
        console.log({ openDrawerLocation: openDrawerLocation });

        if (openDrawerLocation === 'bottom') {
            setIsDrawerOpen(true);

            switch (bottomDrawerExpansionHeight) {
                case 'expandedMid':
                    setDrawerHeight(BOTTOM_DRAWER_HEIGHT_MID);

                    break;
                case 'expandedLarge':
                    setDrawerHeight(BOTTOM_DRAWER_HEIGHT_HIGH);

                    break;
                case 'expandedSmall':
                    setDrawerHeight(BOTTOM_DRAWER_HEIGHT_LOW);

                    break;
            }
        } else {
            setIsDrawerOpen(false);
        }

        if (isDrawerOpen && drawerRef.current) {
            console.log('giving drawer focus');

            drawerRef.current.focus();
        }
    }, [
        isDrawerOpen,
        setIsDrawerOpen,
        drawerHeight,
        openDrawerLocation,
        bottomDrawerExpansionHeight,
    ]);

    const handleDrawerCloseButtonClick = () => {
        // eslint-disable-next-line no-restricted-globals
        if (isCreateConnectionOpen) {
            // eslint-disable-next-line no-restricted-globals
            const proceedToClose = confirm(
                'Are you sure you want to clear the connection creation?'
            );

            if (proceedToClose) {
                closeDrawer();
            } else {
                console.log("Don't cancel connection.");
            }
        } else {
            closeDrawer();
        }
    };

    const handleClickAway = () => {
        if (openDrawerLocation !== 'bottom') return;

        console.log({ clickAway: isCreateConnectionOpen });

        console.log({ selectedToMemberId });

        if (isCreateConnectionOpen && isNullOrUndefined(selectedToMemberId)) {
            dispatch(toggleDrawerExpansion('expandedSmall'));
        }

        if (isCreateConnectionOpen) return;

        closeDrawer();
    };

    const closeDrawer = () => {
        console.log('Connection cancelled.');

        dispatch(toggleOpenDrawerLocation(null));

        dispatch(closeConnections());

        setIsDrawerOpen(false);
    };

    return (
        <Drawer
            PaperProps={{
                sx: {
                    height: `${drawerHeight}vh`,
                    width: '90vw',
                    margin: 'auto',
                    p: 4,
                    borderLeft: '1px solid rgba(0, 0, 0, 0.12)',
                    borderRight: '1px solid rgba(0, 0, 0, 0.12)',
                    borderRadius: '20px 20px 0px 0px',
                    overflow: 'hidden',
                },
            }}
            anchor="bottom"
            open={isDrawerOpen}
            variant="persistent"
        >
            <ClickAwayListener
                onClickAway={handleClickAway}
                mouseEvent={isDrawerOpen ? 'onClick' : false}
                touchEvent={isDrawerOpen ? 'onTouchEnd' : false}
            >
                <Box>
                    <Box
                        sx={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            margin: '2, 4, 0, 4',
                            justifyContent: 'space-between',
                        }}
                    >
                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                            {isCreateConnectionOpen ? <BlinkingStatusDot /> : null}
                            <Box sx={{ mb: 2, ml: 2 }}>
                                <Typography variant="h3" sx={{ mb: 0 }}>
                                    {drawerTitle}
                                </Typography>
                            </Box>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'flex-end' }}>
                            <Tooltip title="Expand/Contract Connection Maker Panel">
                                <IconButton
                                    data-testid="expand-notes-panel-button"
                                    onClick={() => {
                                        toggleDrawerHeight();
                                    }}
                                >
                                    {/* Expand Icons are reversed for bottom drawer use case */}
                                    {drawerHeight === BOTTOM_DRAWER_HEIGHT_HIGH ||
                                    drawerHeight === BOTTOM_DRAWER_HEIGHT_MID ? (
                                        <ExpandMoreIcon />
                                    ) : (
                                        <ExpandLessIcon />
                                    )}
                                </IconButton>
                            </Tooltip>
                            <Tooltip title="Close Notes Panel">
                                <IconButton
                                    data-testid="close-notes-panel-button"
                                    onClick={handleDrawerCloseButtonClick}
                                >
                                    <CloseIcon />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </Box>
                    <Divider variant="fullWidth" sx={{ mb: 3 }} />
                    {isCreateConnectionOpen ? <CreateConnectionTool /> : null}
                    {isResourceSelfNotesOpen ? <SelfNotesList /> : null}
                </Box>
            </ClickAwayListener>
        </Drawer>
    );
};

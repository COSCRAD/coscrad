import { isNullOrUndefined } from '@coscrad/validation-constraints';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type BottomDrawerExpansionHeight = 'expandedSmall' | 'expandedMid' | 'expandedLarge';

type AnchorLocation = 'bottom' | 'right';

type DrawerTitle = string;

export type DrawerState = {
    openDrawerLocation: AnchorLocation | null;
    bottomDrawerExpansionHeight: BottomDrawerExpansionHeight | null;
    drawerTitle: DrawerTitle | null;
};

const isBottomDrawerOpen = (drawerState: DrawerState): boolean => {
    const { openDrawerLocation } = drawerState;

    return openDrawerLocation === 'bottom';
};

const initialState: DrawerState = {
    openDrawerLocation: null,
    bottomDrawerExpansionHeight: null,
    drawerTitle: null,
};

export const drawerSlice = createSlice({
    name: 'drawers',
    initialState: initialState,
    reducers: {
        toggleOpenDrawerLocation: (state, action: PayloadAction<AnchorLocation>) => {
            state.openDrawerLocation = action.payload;

            console.log('in slice drawer location: ', state.openDrawerLocation);

            state.drawerTitle = null;
        },
        toggleDrawerExpansion: (state, action: PayloadAction<BottomDrawerExpansionHeight>) => {
            state.bottomDrawerExpansionHeight = action.payload;
            console.log({ toggleDrawerExpansion: state.bottomDrawerExpansionHeight });
        },
        setDrawerTitle: (state, action: PayloadAction<DrawerTitle>) => {
            if (isNullOrUndefined(state.drawerTitle)) state.drawerTitle = action.payload;
            else console.log('Drawer title is already set, do not update');
        },
    },
});

export const { toggleOpenDrawerLocation, toggleDrawerExpansion, setDrawerTitle } =
    drawerSlice.actions;

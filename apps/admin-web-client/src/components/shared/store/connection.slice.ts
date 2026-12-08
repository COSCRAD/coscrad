import { ResourceCompositeIdentifier } from '@coscrad/api-interfaces';
import { isNullOrUndefined } from '@coscrad/validation-constraints';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../../store';
import { toggleOpenDrawerLocation } from '../drawers/store';

type ConnectionMembers = {
    to: ResourceCompositeIdentifier | null;
    from: ResourceCompositeIdentifier | null;
};

interface ConnectionSliceState {
    newConnectionMembers: ConnectionMembers | null;
    compositeIdForConnections: ResourceCompositeIdentifier | null;
    compositeIdForSelfNotes: ResourceCompositeIdentifier | null;
}

const initialState: ConnectionSliceState = {
    newConnectionMembers: null,
    compositeIdForConnections: null,
    compositeIdForSelfNotes: null,
};

export const connectionSlice = createSlice({
    name: 'connection-drawer',
    initialState: initialState,
    reducers: {
        setFromResource: (state, action: PayloadAction<ResourceCompositeIdentifier>) => {
            if (isNullOrUndefined(state.newConnectionMembers?.to))
                state.newConnectionMembers = { from: action.payload, to: null };
            else console.log('To member is not null');
        },
        setToResource: (state, action: PayloadAction<ResourceCompositeIdentifier>) => {
            if (action.payload.id !== state.newConnectionMembers?.from?.id)
                state.newConnectionMembers.to = action.payload;
            else console.log('Ids for from and to are the same');
        },
        setCompositeIdForConnections: (
            state,
            action: PayloadAction<ResourceCompositeIdentifier>
        ) => {
            state.compositeIdForConnections = action.payload;
        },
        setCompositeIdForSelfNotes: (state, action: PayloadAction<ResourceCompositeIdentifier>) => {
            state.compositeIdForSelfNotes = action.payload;
        },
        closeConnections: (state) => {
            state.newConnectionMembers = null;

            state.compositeIdForConnections = null;

            state.compositeIdForSelfNotes = null;
        },
    },
    extraReducers: (builder) => {
        builder.addCase(toggleOpenDrawerLocation, (state, action) => {
            if (action.payload === null) {
                state.compositeIdForConnections = null;
            }
        });
    },
});

export const selectIsCreateConnectionOpen = (state: RootState): boolean => {
    if (!isNullOrUndefined(state.connectionSlice?.newConnectionMembers)) {
        return true;
    } else {
        return false;
    }
};

export const selectIsResourceConnectionsOpen = (state: RootState): boolean => {
    if (!isNullOrUndefined(state.connectionSlice?.compositeIdForConnections)) {
        return true;
    } else {
        return false;
    }
};

export const selectIsSelfNotesOpen = (state: RootState): boolean => {
    if (!isNullOrUndefined(state.connectionSlice?.compositeIdForSelfNotes)) {
        return true;
    } else {
        return false;
    }
};

export const selectUserSelectedFromMemberId = (state: RootState): string =>
    state.connectionSlice?.newConnectionMembers?.from?.id;

export const selectUserSelectedToMemberId = (state: RootState): string =>
    state.connectionSlice?.newConnectionMembers?.to?.id;

export const {
    setFromResource,
    setToResource,
    setCompositeIdForConnections,
    setCompositeIdForSelfNotes,
    closeConnections,
} = connectionSlice.actions;

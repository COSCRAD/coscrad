import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getConfig } from '../../config';
import { RESOURCE_CACHE_TAG_TYPES } from './constants';

export const baseApi = createApi({
    reducerPath: 'api',
    baseQuery: fetchBaseQuery({
        baseUrl: `${getConfig().apiUrl}/`,
        prepareHeaders: (headers) => {
            // Shared auth headers, etc.
            return headers;
        },
    }),
    // Declare all resource tag types here so features can cross-invalidate each other
    tagTypes: RESOURCE_CACHE_TAG_TYPES,
    endpoints: () => ({}),
});

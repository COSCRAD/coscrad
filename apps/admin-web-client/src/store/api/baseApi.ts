import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { getConfig } from '../../config';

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
    tagTypes: ['term', 'spatial-feature', 'connection', 'vocabulary-lists', 'contributors'],
    endpoints: () => ({}),
});

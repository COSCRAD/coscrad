import { ICoscradContributorViewModel, IIndexQueryResult } from '@coscrad/api-interfaces';
import { baseApi } from '../../../../store/api';
import { UserIndexQueryOptionsStateTBA } from '../../store';

export interface ContributorsForTerm {
    id: string;
    label: string;
}

export const contributorApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        fetchContributors: builder.query<
            IIndexQueryResult<ICoscradContributorViewModel>,
            UserIndexQueryOptionsStateTBA<ICoscradContributorViewModel>
        >({
            query: (options) => ({
                url: `contributors`,
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(options),
            }),
            providesTags: (result) =>
                result
                    ? [
                          ...result.entities.map(({ id }) => ({
                              type: 'contributors' as const,
                              id,
                          })),
                          { type: 'contributors', id: 'LIST' },
                      ]
                    : [{ type: 'contributors', id: 'LIST' }],
            keepUnusedDataFor: 300,
        }),
        fetchContributorsById: builder.query<ICoscradContributorViewModel, string>({
            query: (id: string) => `contributors/${id}`,
            providesTags: (result, error, id) => {
                const tag = { type: 'contributors', id } as const;

                return [tag];
            },
        }),
    }),
});

export const { useFetchContributorsQuery, useFetchContributorsByIdQuery } = contributorApi;

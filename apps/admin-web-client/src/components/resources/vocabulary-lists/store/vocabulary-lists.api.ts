import { IIndexQueryResult, IVocabularyListViewModel } from '@coscrad/api-interfaces';
import { baseApi } from '../../../../store/api';

const resourceEndpointUrl = 'resources/vocabularyLists';

export const vocabularyListApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        fetchVocabularyListById: builder.query<IVocabularyListViewModel, string>({
            query: (id: string) => `${resourceEndpointUrl}/${id}`,
            providesTags: (result, error, id) => {
                const tag = { type: 'vocabulary-lists', id } as const;

                return [tag];
            },
        }),
        fetchVocabularyLists: builder.query<IIndexQueryResult<IVocabularyListViewModel>, void>({
            // TODO inject user pagination and filter options
            query: () => ({
                url: resourceEndpointUrl,
                method: 'GET',
            }),
        }),
    }),
});

export const { useFetchVocabularyListsQuery, useFetchVocabularyListByIdQuery } = vocabularyListApi;

import {
    AggregateCompositeIdentifier,
    EdgeConnectionContextType,
    ICategorizableIndexQueryResult,
    IMultilingualText,
    INoteViewModel,
    LanguageCode,
    ResourceCompositeIdentifier,
} from '@coscrad/api-interfaces';
import { RootState } from '../../../../store';
import { baseApi } from '../../../../store/api';
import { acquireIdApi } from '../../../id-generation/store';
import { transformApiError } from '../../../utils/transform-api-error';
import {
    addFeedbackCommand,
    FeedBack,
    FeedbackCommand,
    FeedbackTypeEnum,
    showFeedBackMessageInSnackbar,
} from '../../store';
import { ApiCommandFsa } from '../../types/api-types';

type ConnectionCommandFsa = {
    commandFsa: ApiCommandFsa;
};

export type ConnectionPayload = {
    aggregateCompositeIdentifier: AggregateCompositeIdentifier;
    toMemberCompositeIdentifier: ResourceCompositeIdentifier;
    toMemberContext: { type: EdgeConnectionContextType.general };
    fromMemberCompositeIdentifier: ResourceCompositeIdentifier;
    fromMemberContext: { type: EdgeConnectionContextType.general };
    text: IMultilingualText;
    languageCode: LanguageCode;
};

export type NotePayload = {
    aggregateCompositeIdentifier: AggregateCompositeIdentifier;
    resourceCompositeIdentifier: ResourceCompositeIdentifier;
    text: string;
    languageCode: LanguageCode;
    resourceContext: { type: string };
};

type WoKCommandPayload = ConnectionPayload | NotePayload;

export const webOfKnowledgeApi = baseApi.injectEndpoints({
    endpoints: (builder) => ({
        fetchConnectionById: builder.query<INoteViewModel, string>({
            query: (id: string) => `webOfKnowledge/${id}`,
            providesTags: () => {
                const tag = { type: 'connection' } as const;

                return [tag];
            },
        }),
        fetchConnections: builder.query<ICategorizableIndexQueryResult<INoteViewModel>, void>({
            query: () => ({ url: `webOfKnowledge`, method: 'POST' }),
            providesTags: (result) =>
                result
                    ? [
                          ...result.entities.map(({ id }) => ({
                              type: 'connection' as const,
                              id,
                          })),
                          { type: 'connection', id: 'LIST' },
                      ]
                    : [{ type: 'connection', id: 'LIST' }],
            keepUnusedDataFor: 300,
        }),
        executeEdgeConnectionCommand: builder.mutation<string, ConnectionCommandFsa>({
            query: ({ commandFsa }: ConnectionCommandFsa) => ({
                url: 'commands',
                method: 'POST',
                body: commandFsa,
                responseHandler: 'text',
            }),
            onQueryStarted: async (
                { commandFsa: { type: commandType, payload } }: ConnectionCommandFsa,
                { dispatch, getState, queryFulfilled }
            ) => {
                console.log({ commandType });

                // Create helper?
                const apiCommand: FeedbackCommand = {
                    command: {
                        commandType: commandType,
                        payload: payload,
                    },
                };

                dispatch(addFeedbackCommand(apiCommand));

                // let noteId = '';

                // let fromId = '';

                // let toId = '';

                // let commandPayload: WoKCommandPayload;

                // let noteCacheHandler: ResourceCacheHandler;

                // let fromCacheHandler: ResourceCacheHandler;

                // let toCacheHandler: ResourceCacheHandler;

                // switch (commandType) {
                //     case 'CREATE_NOTE_ABOUT_RESOURCE': {
                //         commandPayload = payload as NotePayload;

                //         const { id: payloadId, type } = commandPayload.resourceCompositeIdentifier;

                //         noteId = payloadId;

                //         noteCacheHandler = resourceCacheHandlers[type];

                //         break;
                //     }
                //     case 'CONNECT_RESOURCES_WITH_NOTE': {
                //         commandPayload = payload as ConnectionPayload;

                //         const { id: payloadFromId, type: payloadFromType } =
                //             commandPayload.fromMemberCompositeIdentifier;

                //         fromId = payloadFromId;

                //         fromCacheHandler = resourceCacheHandlers[payloadFromType];

                //         const { id: payloadToId, type: payloadToType } =
                //             commandPayload.toMemberCompositeIdentifier;

                //         toId = payloadToId;

                //         toCacheHandler = resourceCacheHandlers[payloadToType];

                //         break;
                //     }
                // }

                try {
                    const { data: commandAcknowledgement } = await queryFulfilled;

                    if (commandAcknowledgement === 'Ack') {
                        console.log('command successful', commandType);

                        dispatch(webOfKnowledgeApi.util.invalidateTags(['connection']));

                        //     if (commandType === 'CREATE_NOTE_ABOUT_RESOURCE') {
                        //         (noteCacheHandler.api.util.updateQueryData as any)(
                        //             noteCacheHandler.endPoint,
                        //             noteId,
                        //             (draft) => {
                        //                 const;
                        //             }
                        //         );
                        //     }
                    }

                    dispatch(acquireIdApi.util.invalidateTags(['ids']));
                } catch (error) {
                    const state = getState() as RootState;

                    const commandPayloads = state?.feedbackSlice?.feedbackCommands?.map(
                        ({ command }) => command
                    );

                    console.log(
                        `Error attempting to add edge connection: ${JSON.stringify(
                            commandPayloads
                        )}`
                    );

                    const apiErrorMessage: string = transformApiError(error);

                    const feedback: FeedBack = {
                        severity: FeedbackTypeEnum.error,
                        title: 'Error - Adding Edge Connection',
                        feedbackMessage: apiErrorMessage,
                    };

                    dispatch(showFeedBackMessageInSnackbar(feedback));
                }
            },
        }),
    }),
});

export const {
    useFetchConnectionByIdQuery,
    useFetchConnectionsQuery,
    useExecuteEdgeConnectionCommandMutation,
} = webOfKnowledgeApi;

import { spatialFeatureApi } from '../../components/resources/spatial-features/store/spatial-feature.api';
import { termApi } from '../../components/resources/terms/store';
import { vocabularyListApi } from '../../components/resources/vocabulary-lists/store';
import { webOfKnowledgeApi } from '../../components/shared/web-of-knowledge';
import { AppInjectedApis, ResourceCacheTagTypes } from '../api/types';

export type ResourceCacheHandler = {
    // api is too complex to be worth typing for this prototype
    api: any;
    endPoint: string;
    tagType: ResourceCacheTagTypes;
};

type ResourceCacheHandlers = Partial<Record<AppInjectedApis, ResourceCacheHandler>>;

/**
 * This registry is only needed for cross-resource nested cache updates for api's like
 * the webofknowledgeapi that need the specific api and endpoint to apply updates to
 */
export const resourceCacheHandlers: ResourceCacheHandlers = {
    term: {
        api: termApi,
        endPoint: 'fetchTermById',
        tagType: 'term',
    },
    spatialFeature: {
        api: spatialFeatureApi,
        endPoint: 'fetchSpatialFeatureById',
        tagType: 'spatial-feature',
    },
    vocabularyList: {
        api: vocabularyListApi,
        endPoint: 'fetchVocabularyListById',
        tagType: 'vocabulary-lists',
    },
    webOfKnowledge: {
        api: webOfKnowledgeApi,
        endPoint: 'fetchConnections',
        tagType: 'connection',
    },
};

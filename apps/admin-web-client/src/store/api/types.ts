import { ResourceType } from '@coscrad/api-interfaces';
import { RESOURCE_CACHE_TAG_TYPES } from './constants';

export type ResourceCacheTagTypes = typeof RESOURCE_CACHE_TAG_TYPES[number];

type NonResourceTypeApis = 'connections' | 'webOfKnowledge';

export type AppInjectedApis = ResourceType | NonResourceTypeApis;

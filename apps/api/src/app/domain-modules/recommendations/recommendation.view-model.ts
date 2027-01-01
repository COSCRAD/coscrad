import { MultilingualText } from '../../../domain/common/entities/multilingual-text';

export class RecommendationViewModel {
    id: string;

    link: string;

    description: MultilingualText;

    /**
     * We could do the joins on the server and send back an SDUI representation
     * of the thumbnail.
     */
    // thumbnail: ThumbnailDetailCard;
}

export class RecommendationBlock {
    resourceType: string;

    recommendedResources: RecommendationListViewModel[];
}

export class RecommendationListViewModel {
    title: MultilingualText;

    blocks: RecommendationBlock[];
}

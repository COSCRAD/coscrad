import { CoscradUserWithGroups } from '../../../domain/models/user-management/user/entities/user/coscrad-user-with-groups';
import { ResultOrError } from '../../../types/ResultOrError';
import { MonthAndDate } from './recommendation.entity';
import { RecommendationViewModel } from './recommendation.view-model';

export const RECOMMENDATION_REPOSITORY_INJECTION_TOKEN =
    'RECOMMENDATION_REPOSITORY_INJECTION_TOKEN';

export interface IRecommendationRepository {
    recommendToAudience(audience: string): Promise<ResultOrError<{ id: string }>>;

    featureOn(monthAndDay: MonthAndDate): Promise<ResultOrError<{ id: string }>>;

    getRecommendations(_: {
        monthAndDate: MonthAndDate;
        user?: CoscradUserWithGroups;
    }): RecommendationViewModel[];
}

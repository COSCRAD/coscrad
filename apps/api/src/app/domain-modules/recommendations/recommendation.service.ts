import { Inject, NotImplementedException } from '@nestjs/common';
import { CoscradUserWithGroups } from '../../../domain/models/user-management/user/entities/user/coscrad-user-with-groups';
import { MonthAndDate } from './recommendation.entity';
import {
    RECOMMENDATION_REPOSITORY_INJECTION_TOKEN,
    type IRecommendationRepository,
} from './recommendation.repository.interface';

interface IAudienceManager {
    exists(audienceLabel: string): Promise<boolean>;
}

export class RecommendationService {
    constructor(
        @Inject(RECOMMENDATION_REPOSITORY_INJECTION_TOKEN)
        private readonly repository: IRecommendationRepository,
        /**
         * We abstract over this because we are not certain how we should manage
         * audiences as entities. We might want to put the allowed values on the
         * config. We might want to have a separate `audience` entity.
         *
         * One thing to consider is whether we ever relabel the audience. Also,
         * what if we need to customize icons, and update descriptions for an audience?
         */
        // @Inject(AUDIENCE_VALIDATION_SERVICE_INJECTION_TOKEN)
        private readonly audienceManager: IAudienceManager
    ) {}

    forAudience(_: { audience: string; monthAndDay: MonthAndDate; user?: CoscradUserWithGroups }) {
        throw new NotImplementedException();
    }

    forDate(_: { monthAndDay: MonthAndDate; user?: CoscradUserWithGroups }) {
        throw new NotImplementedException();
    }
}

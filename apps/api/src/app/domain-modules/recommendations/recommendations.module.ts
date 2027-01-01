import { Module } from '@nestjs/common';
import { IdGenerationModule } from '../../../lib/id-generation/id-generation.module';
import { ArangoConnectionProvider } from '../../../persistence/database/arango-connection.provider';
import { PersistenceModule } from '../../../persistence/persistence.module';
import { ArangoRecommendationRepository } from './arango-recommendation.respository';
import { RecommendationController } from './recommendation.controller';
import { RECOMMENDATION_REPOSITORY_INJECTION_TOKEN } from './recommendation.repository.interface';
import { RecommendationService } from './recommendation.service';

@Module({
    imports: [PersistenceModule, IdGenerationModule],
    /**
     * We will also need some generic service that allows us to validate resources'
     * availability to appear in recommendations.
     */
    providers: [
        RecommendationService,
        {
            provide: RECOMMENDATION_REPOSITORY_INJECTION_TOKEN,
            useFactory: (conectionProvider: ArangoConnectionProvider) =>
                new ArangoRecommendationRepository(conectionProvider),
            inject: [ArangoConnectionProvider],
        },
    ],
    controllers: [RecommendationController],
})
export class RecommendationModule {}

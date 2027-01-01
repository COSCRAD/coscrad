import { CoscradUserWithGroups } from '../../../domain/models/user-management/user/entities/user/coscrad-user-with-groups';
import { ArangoConnectionProvider } from '../../../persistence/database/arango-connection.provider';
import { ArangoDatabase } from '../../../persistence/database/arango-database';
import { ArangoDatabaseForCollection } from '../../../persistence/database/arango-database-for-collection';
import { DTO } from '../../../types/DTO';
import { ResultOrError } from '../../../types/ResultOrError';
import { MonthAndDate } from './recommendation.entity';
import { IRecommendationRepository } from './recommendation.repository.interface';
import { RecommendationViewModel } from './recommendation.view-model';

export class ArangoRecommendationRepository implements IRecommendationRepository {
    private readonly database: ArangoDatabaseForCollection<DTO<RecommendationViewModel>>;

    constructor(arangoConnectionProvider: ArangoConnectionProvider) {
        this.database = new ArangoDatabaseForCollection(
            new ArangoDatabase(arangoConnectionProvider.getConnection()),
            'recommendations'
        );
    }

    recommendToAudience(_audience: string): Promise<ResultOrError<{ id: string }>> {
        throw new Error('Method not implemented.');
    }

    featureOn(_monthAndDay: MonthAndDate): Promise<ResultOrError<{ id: string }>> {
        throw new Error('Method not implemented.');
    }

    getRecommendations(_: {
        monthAndDate: MonthAndDate;
        user?: CoscradUserWithGroups;
    }): RecommendationViewModel[] {
        throw new Error('Method not implemented.');
    }
}

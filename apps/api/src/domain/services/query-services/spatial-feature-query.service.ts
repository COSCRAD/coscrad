import { IIndexQueryResult, ISpatialFeatureViewModel } from '@coscrad/api-interfaces';
import { Inject, Injectable, NotImplementedException } from '@nestjs/common';
import { CommandInfoService } from '../../../app/controllers/command/services/command-info-service';
import { UserQueryOptions } from '../../../app/controllers/resources/term.controller';
import { Maybe } from '../../../lib/types/maybe';
import {
    ISpatialFeatureQueryRepository,
    SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN,
} from '../../models/spatial-feature/queries/spatial-feature-query-repository.interface';
import { CoscradUserWithGroups } from '../../models/user-management/user/entities/user/coscrad-user-with-groups';
import { AggregateId } from '../../types/AggregateId';
import { ResourceType } from '../../types/ResourceType';

@Injectable()
export class SpatialFeatureQueryService {
    protected readonly type = ResourceType.spatialFeature;

    constructor(
        @Inject(SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN)
        private readonly spatialFeatureQueryRepo: ISpatialFeatureQueryRepository,
        @Inject(CommandInfoService) private readonly commandInfoService: CommandInfoService
    ) {}

    async fetchById(
        _id: AggregateId,
        _userWithGroups?: CoscradUserWithGroups
    ): Promise<Maybe<ISpatialFeatureViewModel>> {
        throw new NotImplementedException();
    }

    async fetchMany(
        _userWithGroups?: CoscradUserWithGroups,
        _options?: UserQueryOptions
    ): Promise<IIndexQueryResult<ISpatialFeatureViewModel>> {
        throw new NotImplementedException();
    }
}

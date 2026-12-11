import {
    ICommandFormAndLabels,
    IIndexQueryResult,
    ISpatialFeatureViewModel,
} from '@coscrad/api-interfaces';
import { Inject, Injectable, NotImplementedException } from '@nestjs/common';
import {
    CommandContext,
    CommandInfoService,
} from '../../../app/controllers/command/services/command-info-service';
import { UserQueryOptions } from '../../../app/controllers/resources/term.controller';
import { Maybe } from '../../../lib/types/maybe';
import { isNotFound, NotFound } from '../../../lib/types/not-found';
import {
    ISpatialFeatureQueryRepository,
    SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN,
} from '../../models/spatial-feature/queries/spatial-feature-query-repository.interface';
import { CoscradUserWithGroups } from '../../models/user-management/user/entities/user/coscrad-user-with-groups';
import { AggregateId } from '../../types/AggregateId';
import { ResourceType } from '../../types/ResourceType';
import { fetchActionsForUser } from './utilities/fetch-actions-for-user';

@Injectable()
export class SpatialFeatureQueryService {
    protected readonly type = ResourceType.spatialFeature;

    constructor(
        @Inject(SPATIAL_FEATURE_QUERY_REPOSITORY_TOKEN)
        private readonly spatialFeatureQueryRepo: ISpatialFeatureQueryRepository,
        @Inject(CommandInfoService) private readonly commandInfoService: CommandInfoService
    ) {}

    async fetchById(
        id: AggregateId,
        userWithGroups?: CoscradUserWithGroups
    ): Promise<Maybe<ISpatialFeatureViewModel>> {
        const result = await this.spatialFeatureQueryRepo.fetchById(id, userWithGroups);

        if (isNotFound(result)) return NotFound;

        const transformed = result as unknown as ISpatialFeatureViewModel;

        transformed.actions = this.fetchUserActions(userWithGroups, [result]);

        return transformed;
    }

    async fetchMany(
        _userWithGroups?: CoscradUserWithGroups,
        _options?: UserQueryOptions
    ): Promise<IIndexQueryResult<ISpatialFeatureViewModel>> {
        throw new NotImplementedException();
    }

    private fetchUserActions(
        systemUser: CoscradUserWithGroups,
        commandContexts: CommandContext[]
    ): ICommandFormAndLabels[] {
        return commandContexts.flatMap((commandContext) =>
            fetchActionsForUser(this.commandInfoService, systemUser, commandContext)
        );
    }
}

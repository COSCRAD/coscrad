import {
    ICommandFormAndLabels,
    IIndexQueryResult,
    ISpatialFeatureViewModel,
} from '@coscrad/api-interfaces';
import { Inject, Injectable } from '@nestjs/common';
import {
    CommandContext,
    CommandInfoService,
} from '../../../app/controllers/command/services/command-info-service';
import { UserQueryOptions } from '../../../app/controllers/resources/term.controller';
import { Maybe } from '../../../lib/types/maybe';
import { isNotFound, NotFound } from '../../../lib/types/not-found';
import { Point } from '../../models/spatial-feature/point/entities/point.entity';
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
        userWithGroups?: CoscradUserWithGroups,
        options?: UserQueryOptions
    ): Promise<IIndexQueryResult<ISpatialFeatureViewModel>> {
        const { entities, page, count } = await this.spatialFeatureQueryRepo.fetchMany({
            ...(options || {}),
            user: userWithGroups,
        });

        const result = {
            entities: entities.map((e) => {
                const entity = e as unknown as ISpatialFeatureViewModel;

                (entity as unknown as ISpatialFeatureViewModel).actions = this.fetchUserActions(
                    userWithGroups,
                    [e]
                );

                return entity as ISpatialFeatureViewModel;
            }),
            indexScopedActions: this.fetchUserActions(userWithGroups, [Point]),
            page,
            count,
        };

        return result;
    }

    private fetchUserActions(
        systemUser: CoscradUserWithGroups,
        commandContexts: CommandContext[]
    ): ICommandFormAndLabels[] {
        return commandContexts.flatMap((commandContext) =>
            fetchActionsForUser(this.commandInfoService, systemUser, commandContext)
        );
    }

    static getIndexScopedCommands(): string[] {
        return ['CREATE_POINT']; // CREATE_LINE, CREATE_POLYGON
    }
}

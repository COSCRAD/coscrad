import { getCoscradDataSchema, validateFieldPathForCoscradModel } from '@coscrad/data-types';
import { Body, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { OptionalJwtAuthGuard } from '../../../authorization/optional-jwt-auth-guard';
import { EventSourcedSpatialFeatureViewModel } from '../../../domain/models/spatial-feature/queries/spatial-feature.view-model.event-sourced';
import { SpatialFeatureQueryService } from '../../../domain/services/query-services/spatial-feature-query.service';
import { ResourceType } from '../../../domain/types/ResourceType';
import { extractPathsFromUserFilter } from '../../../lib/coscrad-query-language';
import { InternalError } from '../../../lib/errors/InternalError';
import { ResourceController } from '../../domain-modules/web-of-knowledge';
import { CoscradInvalidUserInputException } from '../response-mapping/CoscradExceptions';
import buildByIdApiParamMetadata from './common/buildByIdApiParamMetadata';
import { UserQueryOptions } from './term.controller';

// TODO reorganize this, so its with spatial feature
@ResourceController({
    resourceType: ResourceType.spatialFeature,
})
export class SpatialFeatureController {
    constructor(private readonly spatialFeatureQueryService: SpatialFeatureQueryService) {}

    @ApiBearerAuth('JWT')
    @UseGuards(OptionalJwtAuthGuard)
    @ApiParam(buildByIdApiParamMetadata())
    @Get(`/:id`)
    async fetchById(@Request() req, @Param('id') id: string) {
        const searchResult = await this.spatialFeatureQueryService.fetchById(
            id,
            req.user || undefined
        );

        return searchResult;
    }

    @ApiBearerAuth('JWT')
    @UseGuards(OptionalJwtAuthGuard)
    @Post('')
    async fetchMany(@Request() req, @Body() userQueryOptions?: UserQueryOptions) {
        const { filter } = userQueryOptions || {};

        // TODO do this in middleware
        if (filter) {
            const schema = getCoscradDataSchema(EventSourcedSpatialFeatureViewModel);

            const allPaths = extractPathsFromUserFilter(filter);

            const result = allPaths.flatMap((path) =>
                validateFieldPathForCoscradModel(path, schema)
            );

            if (result.length > 0) {
                return new CoscradInvalidUserInputException(
                    new InternalError(
                        `Encountered an invalid filter condition on user-defined query`,
                        result.map(({ message }) => new InternalError(message))
                    )
                );
            }
        }

        const result = await this.spatialFeatureQueryService.fetchMany(
            req.user || undefined,
            userQueryOptions
        );

        return result;
    }
}

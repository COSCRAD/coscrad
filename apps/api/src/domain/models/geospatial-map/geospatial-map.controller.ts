import { getCoscradDataSchema, validateFieldPathForCoscradModel } from '@coscrad/data-types';
import { Body, Get, Param, Post, Request, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import buildByIdApiParamMetadata from '../../../app/controllers/resources/common/buildByIdApiParamMetadata';
import {
    extractPathsFromUserFilter,
    UserQueryOptions,
} from '../../../app/controllers/resources/term.controller';
import { QueryResponseTransformInterceptor } from '../../../app/controllers/response-mapping';
import { CoscradInvalidUserInputException } from '../../../app/controllers/response-mapping/CoscradExceptions';
import { ResourceController } from '../../../app/domain-modules/web-of-knowledge';
import { OptionalJwtAuthGuard } from '../../../authorization/optional-jwt-auth-guard';
import { InternalError } from '../../../lib/errors/InternalError';
import { ResourceType } from '../../types/ResourceType';
import { GeospatialMapQueryService } from './geospatial-map-query.service';
import { GeospatialMapViewModel } from './queries/geospatial-map.view-model';

@ResourceController({
    resourceType: ResourceType.map,
})
@UseInterceptors(QueryResponseTransformInterceptor)
export class GeospatialMapController {
    constructor(private readonly geospatialMapQueryService: GeospatialMapQueryService) {}

    @ApiBearerAuth('JWT')
    @UseGuards(OptionalJwtAuthGuard)
    @ApiParam(buildByIdApiParamMetadata())
    @Get(`/:id`)
    async fetchById(@Request() req, @Param('id') id: string) {
        const searchResult = await this.geospatialMapQueryService.fetchById(
            id,
            req.user || undefined
        );

        return searchResult;
    }

    @ApiBearerAuth('JWT')
    @UseGuards(OptionalJwtAuthGuard)
    @Post('')
    async fetchMany(@Request() req, @Body() userQueryOptions?: UserQueryOptions) {
        // TODO share this with other controllers
        const { filter } = userQueryOptions || {};

        if (filter) {
            const schema = getCoscradDataSchema(GeospatialMapViewModel);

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

        const result = await this.geospatialMapQueryService.fetchMany(
            req.user || undefined,
            userQueryOptions
        );

        return result;
    }
}

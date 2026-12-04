import { isNonEmptyString } from '@coscrad/validation-constraints';
import { Controller, Get, Param, Post, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CoscradContributorQueryService } from '../../domain/services/query-services/coscrad-contributor-query.service';
import { InternalError } from '../../lib/errors/InternalError';
import sendInternalResultAsHttpResponse from './resources/common/sendInternalResultAsHttpResponse';

export const CONTRIBUTOR_INDEX_ROUTE = 'contributors';

@ApiTags('contributors')
@Controller(CONTRIBUTOR_INDEX_ROUTE)
export class CoscradContributorController {
    constructor(private readonly coscradContributorService: CoscradContributorQueryService) {}

    // @ApiBearerAuth('JWT')
    // @UseGuards(AdminJwtGuard)
    @Get('/:id')
    async fetchById(@Res() res, @Param('id') id: string) {
        if (!isNonEmptyString(id))
            return sendInternalResultAsHttpResponse(
                res,
                new InternalError(`Invalid contributor ID: ${id}`)
            );

        const result = await this.coscradContributorService.fetchById(id);

        return sendInternalResultAsHttpResponse(res, result);
    }

    // @ApiBearerAuth('JWT')
    // @UseGuards(AdminJwtGuard)
    @Post('')
    async fetchMany() {
        return this.coscradContributorService.fetchMany();
    }
}

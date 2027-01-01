import { Controller, Get, NotImplementedException } from '@nestjs/common';

@Controller('recommendations')
export class RecommendationController {
    // TODO inject the user
    @Get('featured')
    async getFeatured() {
        throw new NotImplementedException();
    }

    // TODO inject the user
    // TODO can we use the new `QUERY` method?
    @Get('')
    async getRecommendations() {
        throw new NotImplementedException();
    }
}

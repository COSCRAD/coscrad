import { NonEmptyString } from '@coscrad/data-types';

export class RecommendationRequestBodyDto {
    @NonEmptyString({
        label: 'audience',
        description: 'string label for the target audience',
    })
    audience: string;

    // @DateString
    date: string; // Date?
}

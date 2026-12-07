import { InternalError } from '../../errors/InternalError';
import {
    CoscradAndCondition,
    CoscradConditionBlockType,
    CoscradFilterCondition,
    CoscradSimpleCondition,
} from '../models/coscrad-filter-condition';

export const extractPathsFromUserFilter = (
    filter: CoscradFilterCondition,
    paths = []
): string[] => {
    const { type } = filter;

    if (type === CoscradConditionBlockType.SIMPLE) {
        paths.push((filter as CoscradSimpleCondition).field);

        return paths;
    }

    if (type === CoscradConditionBlockType.AND || type === CoscradConditionBlockType.OR) {
        (filter as CoscradAndCondition).conditions.forEach((condition) => {
            paths.push(...extractPathsFromUserFilter(condition));
        });

        return paths;
    }

    throw new InternalError(`Unsupported filter condition type: ${type} for filter: ${filter}`);
};

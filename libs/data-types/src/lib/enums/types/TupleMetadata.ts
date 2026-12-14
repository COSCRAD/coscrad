import { CoscradDataType } from '../../types';
import { ComplexCoscradDataType } from '../../types/ComplexDataTypes/ComplexCoscradDataType';

export type TupleMetadata = {
    types: Omit<CoscradDataType, 'RAW_DATA'>[];

    complexDataType: ComplexCoscradDataType.tuple;
};

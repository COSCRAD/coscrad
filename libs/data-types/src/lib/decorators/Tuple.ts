import { ComplexCoscradDataType } from '../types';
import appendMetadata from '../utilities/appendMetadata';
import mixinDefaultTypeDecoratorOptions from './common/mixinDefaultTypeDecoratorOptions';
import { TypeDecoratorOptions } from './types';

export function Tuple(tupleTypeDefinition: { types: string[] }, userOptions: TypeDecoratorOptions) {
    return (target: Object, propertyKey: string | symbol) => {
        const options = mixinDefaultTypeDecoratorOptions(userOptions);

        appendMetadata(
            target,
            propertyKey,
            // What is the relationship to CoscradComplexDataType in api interfaces?
            { ...tupleTypeDefinition, complexDataType: ComplexCoscradDataType.tuple },
            options
        );
    };
}

/* eslint-disable-next-line */
import {
    CoscradDataType,
    CoscradPropertyTypeDefinition,
    ICoscradUnionDataTypeDefinition,
    isComplexCoscradDataTypeDefinition,
} from '@coscrad/api-interfaces';
/* eslint-disable-next-line */
import {
    ComplexCoscradDataType,
    getConstraintNamesForCoscradDataType,
    SimpleCoscradPropertyTypeDefinition,
} from '@coscrad/data-types';
import { isDeepStrictEqual } from 'util';
/* eslint-disable-next-line */
import {
    CoscradConstraint,
    isConstraintSatisfied,
    isNullOrUndefined,
} from '@coscrad/validation-constraints';
import { validateCoscradModelInstance } from './validate-coscrad-model-instance';

const validateSingleConstraint = (
    propertyName: string,
    inputValue: unknown,
    constraintName: CoscradConstraint
): Error[] => {
    return isConstraintSatisfied(constraintName, inputValue)
        ? []
        : [
              new Error(
                  `${propertyName}: ${inputValue} has failed validation constraint: ${constraintName}`
              ),
          ];
};

const validateArray = (
    propertyName: string,
    inputValue: unknown,
    propertySchema: CoscradPropertyTypeDefinition,
    { isOptional, forbidUnknownValues }: { isOptional: boolean; forbidUnknownValues: boolean }
): Error[] => {
    // TODO use validation lib
    if (!Array.isArray(inputValue))
        return [new Error(`${propertyName} has failed the validation constraint: Is Array`)];

    // Double check that if it's not optional it has length
    if (isOptional && isDeepStrictEqual(inputValue, [])) return [];

    // TODO Add regression test in this lib
    if (!isOptional && isDeepStrictEqual(inputValue, [])) {
        return [
            new Error(
                `${propertyName}: ${inputValue} has failed validation constraint: Non-Empty Array`
            ),
        ];
    }

    // At this point, we are safe to validate each member and collect the results
    return inputValue.flatMap((elementOfInputValue) =>
        validateCoscradModelProperty(
            { ...propertySchema, isArray: false, isOptional: false },
            propertyName,
            elementOfInputValue,
            forbidUnknownValues
        )
    );
};

export const validateCoscradModelProperty = (
    propertyTypeDefinition: CoscradPropertyTypeDefinition,
    propertyName: string,
    actualPropertyValue: any,
    forbidUnknownValues: boolean
): Error[] => {
    const { isOptional, isArray } = propertyTypeDefinition;

    if (isArray)
        /**
         * Reduce through the elements in the array, applying the validation
         * determined by the `CoscradPropertyTypeDefinition` to each member of the
         * array.
         */
        return validateArray(propertyName, actualPropertyValue, propertyTypeDefinition, {
            isOptional,
            forbidUnknownValues,
        });

    const isOptionallyOmitted = isOptional && isNullOrUndefined(actualPropertyValue);

    /**
     * If this property is optional and not specified, all is well.
     */
    if (isOptionallyOmitted) return [];

    if (isComplexCoscradDataTypeDefinition(propertyTypeDefinition)) {
        const { complexDataType } = propertyTypeDefinition;

        if (complexDataType === ComplexCoscradDataType.enum) {
            const { labelsAndValues, enumName } = propertyTypeDefinition;

            const isConstraintSatisfied = labelsAndValues.some(
                ({ value }) => value === actualPropertyValue
            );

            return isConstraintSatisfied
                ? []
                : [
                      new Error(
                          `Property ${propertyName} (${actualPropertyValue}) has failed the validation constraint: is enum ${enumName}`
                      ),
                  ];
        }

        if (complexDataType === ComplexCoscradDataType.union) {
            const { schemaDefinitions, discriminantPath, unionName } =
                propertyTypeDefinition as ICoscradUnionDataTypeDefinition;

            if (isNullOrUndefined(discriminantPath)) {
                throw new Error(
                    `Failed to validate union: ${unionName} with missing discriminant path`
                );
            }

            if (discriminantPath.includes('.')) {
                throw new Error(
                    `nested properties as union type discriminants are not currently supported`
                );
            }

            if (isNullOrUndefined(actualPropertyValue)) {
                return [
                    new Error(`property: ${propertyName} is not an instance of a union member`),
                ];
            }

            const discriminantValue = actualPropertyValue[discriminantPath];

            const schemaDefinitionSearchResult = schemaDefinitions.find(
                ({ discriminant }) => discriminant === discriminantValue
            );

            if (isNullOrUndefined(schemaDefinitionSearchResult)) {
                return [
                    new Error(
                        `Property ${propertyName}.type has failed validation: must be one of: ${schemaDefinitions
                            .map(({ discriminant }) => discriminant)
                            .join(', ')}`
                    ),
                ];
            }

            const { schema } = schemaDefinitionSearchResult;

            return validateCoscradModelInstance(schema, actualPropertyValue, {
                forbidUnknownValues,
            });
        }

        // recurse
        if (complexDataType === ComplexCoscradDataType.nested) {
            const allErrors = validateCoscradModelInstance(
                propertyTypeDefinition.schema,
                actualPropertyValue,
                { forbidUnknownValues }
            );

            if (allErrors.length > 0)
                return [
                    new Error(
                        `Property ${propertyName} has failed nested validation. Inner Errors: ${allErrors.reduce(
                            // TODO We need `InternalError` to be part of a shared lib.
                            (acc, e) => acc.concat('\n').concat(e.toString()),
                            ''
                        )}`
                    ),
                ];

            return [];
        }

        if (complexDataType === ComplexCoscradDataType.tuple) {
            // TODO Why no type safety here?
            const { types } = propertyTypeDefinition as { types: CoscradDataType[] };

            if (!Array.isArray(actualPropertyValue)) {
                return [
                    new Error(
                        `Property ${propertyName} has failed nested validation. Expected a Tuple with types:[${types.join(
                            ','
                        )}]`
                    ),
                ];
            }

            if (actualPropertyValue.length !== types.length) {
                return [
                    new Error(
                        `Property ${propertyName} has failed nested validation. Expected a Tuple with [${types.length}] elements, but received [${actualPropertyValue.length}].`
                    ),
                ];
            }

            /**
             * TODO Actually, we want to validate each element against all of its constraints one at a time.
             */
            const constraints = types.map((nextDataType) =>
                getConstraintNamesForCoscradDataType(nextDataType, { isOptional, isArray })
            );

            const validationResultsPerElement = constraints.map((constraintsForElement, index) =>
                constraintsForElement.reduce(
                    (allErrors: Error[], constraintName) => [
                        ...allErrors,
                        ...validateSingleConstraint(
                            propertyName,
                            actualPropertyValue[index],
                            constraintName
                        ),
                    ],
                    []
                )
            );

            return validationResultsPerElement.flatMap((errorsForThisElement, index) =>
                errorsForThisElement.length > 0
                    ? [
                          new Error(
                              `Property ${propertyName} has failed nested validation at element [${index}]. Inner errors:${errorsForThisElement
                                  .map(({ message }) => message)
                                  .join('\n')}`
                          ),
                      ]
                    : []
            );
        }
        // TODO exhaustive check?
    }

    // investigate why `isComplexCoscradDataTypeDefinition` is not working as a typeguard here
    const { coscradDataType } = propertyTypeDefinition as SimpleCoscradPropertyTypeDefinition;

    if (!coscradDataType) {
        throw new Error(
            `Missing coscradDataType in COSCRAD data taype definition: ${JSON.stringify(
                propertyTypeDefinition
            )}`
        );
    }

    const constraints = getConstraintNamesForCoscradDataType(coscradDataType as CoscradDataType, {
        isOptional,
        isArray,
    });

    return constraints.reduce(
        (allErrors: Error[], constraintName) => [
            ...allErrors,
            ...validateSingleConstraint(propertyName, actualPropertyValue, constraintName),
        ],
        []
    );
};

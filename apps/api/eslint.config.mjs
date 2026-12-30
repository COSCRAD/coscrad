import baseConfig from '../../eslint.config.mjs';

export default [
    ...baseConfig,
    {
        files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
        rules: {
            '@nx/enforce-module-boundaries': [2],
            '@typescript-eslint/no-empty-object-type': [0],
            '@typescript-eslint/no-unsafe-function-type': [0],
            '@typescript-eslint/no-wrapper-object-types': [0],
            '@typescript-eslint/no-unused-vars': [2],
        },
    },
    {
        files: ['**/*.ts', '**/*.tsx'],
        rules: {
            '@nx/enforce-module-boundaries': [2],
        },
    },
    {
        files: ['**/*.js', '**/*.jsx'],
        // Override or add rules here
        rules: {},
    },
];

import baseConfig from '../../eslint.config.mjs';

export default [
    ...baseConfig,
    {
        files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
        // Override or add rules here
        rules: {},
    },
    {
        files: ['**/*.ts', '**/*.tsx'],
        rules: {
            '@typescript-eslint/no-empty-object-type': [0],
            '@typescript-eslint/no-unsafe-function-type': [0],
            '@typescript-eslint/no-wrapper-object-types': [0],
            '@typescript-eslint/no-empty-interface': 0,
        },
    },
    {
        files: ['**/*.js', '**/*.jsx'],
        // Override or add rules here
        rules: {},
    },
];

import baseConfig from '../../eslint.config.mjs';

export default [
    {
        ignores: ['**/dist'],
    },
    ...baseConfig,
    {
        files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
        rules: {
            '@nx/enforce-module-boundaries': [2],
            '@typescript-eslint/ban-types': [0],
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

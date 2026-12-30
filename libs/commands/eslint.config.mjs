import baseConfig from '../../eslint.config.mjs';

export default [
    {
        ignores: ['**/dist'],
    },
    ...baseConfig,
    {
        files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
        // Override or add rules here
        rules: {},
    },
    {
        files: ['**/*.ts', '**/*.tsx'],
        rules: {
            '@typescript-eslint/ban-types': 0,
            '@typescript-eslint/no-empty-interface': 0,
        },
    },
    {
        files: ['**/*.js', '**/*.jsx'],
        // Override or add rules here
        rules: {},
    },
];

import baseConfig from '../../eslint.config.mjs';

export default [
    {
        ignores: ['**/dist'],
    },
    ...baseConfig,
    {
        files: ['**/*.ts'],
        rules: {
            '@typescript-eslint/ban-types': 0,
            '@typescript-eslint/no-empty-interface': 0,
        },
    },
];

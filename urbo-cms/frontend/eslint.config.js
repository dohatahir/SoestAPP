const nx = require('@nx/eslint-plugin');
const tsNoUnnecessaryOptionalChainingAndCoalesce = require('eslint-ts-no-unnecessary-optional-chaining-and-coalesce');

module.exports = [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  {
    ignores: [
      '**/transloco-testing.module.ts',
      '**/test-setup.ts',
      '**/dist',
      '**/generated',
      '**/android',
      '**/ios',
      '**/vite.config.*.timestamp*',
      '**/vitest.config.*.timestamp*',
    ],
  },
  {
    files: ['**/*.ts'],
    plugins: {
      'ts-no-unnecessary-optional-chaining-and-coalesce':
        tsNoUnnecessaryOptionalChainingAndCoalesce,
    },
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['^.*/eslint(\\.base)?\\.config\\.[cm]?js$'],
          depConstraints: [
            {
              sourceTag: '*',
              onlyDependOnLibsWithTags: ['*'],
            },
          ],
        },
      ],
      'ts-no-unnecessary-optional-chaining-and-coalesce/no-unnecessary-optional-chaining-and-coalesce':
        'warn',
      'comma-dangle': ['error', 'always-multiline'],
      'no-inner-declarations': ['error', 'functions'],
      '@typescript-eslint/no-inferrable-types': 'off',
      '@typescript-eslint/typedef': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@angular-eslint/no-host-metadata-property': 'off',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      semi: ['error', 'always'],
      quotes: [
        'error',
        'single',
        {
          avoidEscape: true,
          allowTemplateLiterals: true,
        },
      ],
    },
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.base.json'],
        tsconfigRootDir: __dirname,
      },
    },
  },
  {
    files: ['**/*.json'],
    rules: {
      '@nx/dependency-checks': [
        'error',
        {
          ignoredFiles: ['{projectRoot}/eslint.config.{js,cjs,mjs}'],
          useLocalPathsForWorkspaceDependencies: true,
        },
      ],
    },
    languageOptions: {
      parser: require('jsonc-eslint-parser'),
    },
  },
  {
    files: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
];

import nx from '@nx/eslint-plugin';
import jsoncParser from 'jsonc-eslint-parser';
import tsNoUnnecessaryOptionalChainingAndCoalesce from 'eslint-ts-no-unnecessary-optional-chaining-and-coalesce';

export default [
  ...nx.configs['flat/base'],
  ...nx.configs['flat/typescript'],
  ...nx.configs['flat/javascript'],
  ...nx.configs['flat/angular'],
  ...nx.configs['flat/angular-template'],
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
      'coverage/',
      '**/coverage/**',
      '**/coverage/lcov-report/**',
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
      '@typescript-eslint/no-explicit-any': 'warn',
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
      parser: jsoncParser,
      parserOptions: {
        project: ['./tsconfig.base.json'],
      },
    },
  },
  {
    files: ['**/*.json'],
    languageOptions: {
      parser: jsoncParser,
    },
    rules: {
      '@nx/dependency-checks': [
        'error',
        {
          ignoredFiles: ['{projectRoot}/eslint.config.{js,cjs,mjs,ts}'],
        },
      ],
    },
  },
  {
    files: [
      '**/*.ts',
      '**/*.tsx',
      '**/*.cts',
      '**/*.mts',
      '**/*.js',
      '**/*.jsx',
      '**/*.cjs',
      '**/*.mjs',
    ],
    // Override or add rules here
    rules: {},
  },
];

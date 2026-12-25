import js from '@eslint/js';
import globals from 'globals';
import globalsMirta from '@mirta/globals/wb20/eslint';
import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';
import { defineConfig, globalIgnores } from 'eslint/config';

export default defineConfig([
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    plugins: { js },
    extends: ['js/recommended'],
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globalsMirta,
      },
    },
  },
  // TypeScript Defaults
  tseslint.configs.strictTypeChecked.map(config => ({
    ...config,
    files: ['**/*.ts'],
  })),
  tseslint.configs.stylisticTypeChecked.map(config => ({
    ...config,
    files: ['**/*.ts'],
  })),
  // TypeScript Overrides
  {
    files: ['**/*.ts'],
    rules: {
      // Позволяет работать с dev['deviceId']['controlId']
      '@typescript-eslint/dot-notation': 'off',
      // Разрешает интерполяцию базовых типов
      '@typescript-eslint/restrict-template-expressions': ['error', {
        allowAny: false,
        allowBoolean: true,
        allowNullish: true,
        allowNumber: true,
        allowRegExp: true,
      }],
      // Разрешает неиспользуемые переменные с символом подчёркивания
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          'args': 'all',
          'argsIgnorePattern': '^_',
          'caughtErrors': 'all',
          'caughtErrorsIgnorePattern': '^_',
          'destructuredArrayIgnorePattern': '^_',
          'varsIgnorePattern': '^_',
          'ignoreRestSiblings': true,
        },
      ],
    },
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  // Stylistic Defaults
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    ...stylistic.configs.customize({
      quotes: 'single',
      quoteProps: 'consistent',
      indent: 2,
      semi: true,
    }),
  },
  // Stylistic Overrides
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    rules: {
      '@stylistic/comma-dangle': ['error', {
        'arrays': 'always-multiline',
        'objects': 'always-multiline',
      }],
      '@stylistic/curly-newline': ['error', 'always'],
      '@stylistic/nonblock-statement-body-position': ['error', 'below'],
      '@stylistic/padded-blocks': ['error', {
        'blocks': 'always',
      }],
    },
  },
  globalIgnores([
    'node_modules/',
    'dist/',
  ]),
]);

import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import pluginPrettier from 'eslint-plugin-prettier';
import prettierrc from './prettier.config.mjs';
import pluginSimpleImportSort from 'eslint-plugin-simple-import-sort';
import pluginUnusedImports from 'eslint-plugin-unused-imports';
import pluginImport from 'eslint-plugin-import';

const eslintConfig = defineConfig([
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'node_modules/**']),
  ...nextVitals,
  ...nextTs,
  eslintConfigPrettier,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      prettier: pluginPrettier,
      'simple-import-sort': pluginSimpleImportSort,
      'unused-imports': pluginUnusedImports,
      import: pluginImport,
    },
    rules: {
      'prettier/prettier': ['error', prettierrc, { usePrettierrc: false }],
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            // React core
            ['^react', '^react-dom'],
            // Next.js
            ['^next'],
            // External packages
            ['^@?\\w'],
            // FSD layers (top → bottom)
            ['^@/app'],
            ['^@/features'],
            ['^@/entities'],
            ['^@/shared'],
            // Other internal aliases
            ['^@/'],
            // Relative imports
            ['^\\.'],
            // CSS
            ['^.+\\.s?css$'],
          ],
        },
      ],
      'simple-import-sort/exports': 'error',
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            // features: app 제외
            { target: './src/features', from: './src/app' },
            // entities: app, features 제외
            { target: './src/entities', from: './src/app' },
            { target: './src/entities', from: './src/features' },
            // shared: 모든 상위 레이어 제외
            { target: './src/shared', from: './src/app' },
            { target: './src/shared', from: './src/features' },
            { target: './src/shared', from: './src/entities' },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;

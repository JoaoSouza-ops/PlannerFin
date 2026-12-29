// @ts-check
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const DOMAIN_FORBIDDEN_GLOBALS = [
  'window',
  'self',
  'globalThis',
  'document',
  'navigator',
  'location',
  'history',
  'localStorage',
  'sessionStorage',
  'indexedDB',
  'fetch',
  'XMLHttpRequest',
  'WebSocket',
  'EventSource',
  'Worker',
  'SharedWorker',
  'ServiceWorker',
  'BroadcastChannel',
  'caches',
  'crypto',
  'setTimeout',
  'clearTimeout',
  'setInterval',
  'clearInterval',
  'queueMicrotask',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'alert',
  'confirm',
  'prompt',
  'performance',
  'URL',
  'Blob',
  'File',
  'FileReader',
  'FormData',
  'Headers',
  'Request',
  'Response',
  'AbortController',
  'HTMLElement',
  'Element',
  'Node',
  'Event',
  'CustomEvent',
  'process',
  'Buffer',
  'global',
  '__dirname',
  '__filename',
  'require',
  'module',
  'exports',
];

/**
 * @param {string} escapeRegex
 * @param {{ allowVitest?: boolean }} [options]
 */
function domainImportPatterns(escapeRegex, { allowVitest = false } = {}) {
  return [
    {
      regex: allowVitest
        ? '^(?!\\./|\\.\\./|@/domain/|vitest($|/)).*'
        : '^(?!\\./|\\.\\./|@/domain/).*',
      message:
        'src/domain must remain pure and cannot import external packages, Node modules, or non-domain aliases.',
    },
    {
      regex: escapeRegex,
      message: 'src/domain cannot import modules outside src/domain.',
    },
    {
      regex: '(^|/)(\\.\\./)+(data|features|components|i18n)(/|$)',
      message: 'src/domain cannot import data, features, components, or i18n layers.',
    },
  ];
}

const DOMAIN_DEPTH_CONFIGS = [
  { files: ['src/domain/*.{ts,tsx}'], escapeRegex: '^\\.\\./' },
  { files: ['src/domain/*/*.{ts,tsx}'], escapeRegex: '^(\\.\\./){2}' },
  { files: ['src/domain/*/*/*.{ts,tsx}'], escapeRegex: '^(\\.\\./){3}' },
  { files: ['src/domain/*/*/*/*.{ts,tsx}'], escapeRegex: '^(\\.\\./){4}' },
  { files: ['src/domain/*/*/*/*/**/*.{ts,tsx}'], escapeRegex: '^(\\.\\./){5}' },
];

export default defineConfig([
  {
    ignores: ['dist/**', 'android/**', 'coverage/**', 'node_modules/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{js,mjs,cjs}', '*.config.ts'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/domain/**'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'no-console': ['warn', { allow: ['warn', 'error'] }],
    },
  },
  {
    files: ['src/**/*.tsx'],
    ignores: ['src/domain/**'],
    ...jsxA11y.flatConfigs.recommended,
  },
  {
    // Limite arquitetural: src/domain deve permanecer 100% puro (sem UI, DOM, persistência ou I/O)
    files: ['src/domain/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {},
    },
    rules: {
      'no-console': 'error',
      'no-restricted-globals': [
        'error',
        ...DOMAIN_FORBIDDEN_GLOBALS.map((name) => ({
          name,
          message: `src/domain must remain pure and cannot use DOM/I/O global "${name}".`,
        })),
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ImportExpression',
          message: 'src/domain cannot use dynamic import().',
        },
        {
          selector: 'CallExpression[callee.name="require"]',
          message: 'src/domain cannot use require().',
        },
        {
          selector: 'JSXElement, JSXFragment',
          message: 'src/domain cannot contain JSX/UI code.',
        },
      ],
    },
  },
  ...DOMAIN_DEPTH_CONFIGS.flatMap(({ files, escapeRegex }) => [
    {
      files,
      ignores: ['**/*.{test,spec}.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: domainImportPatterns(escapeRegex),
          },
        ],
      },
    },
    {
      files: files.map((pattern) => pattern.replace('.{ts,tsx}', '.{test,spec}.ts')),
      rules: {
        'no-restricted-imports': [
          'error',
          {
            patterns: domainImportPatterns(escapeRegex, { allowVitest: true }),
          },
        ],
      },
    },
  ]),
  eslintConfigPrettier,
]);

import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default [
  { ignores: ['dist', 'node_modules'] },

  // React components
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...js.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },

  // Original V4 engine and the bundled QR library: kept as they are, so only
  // check for real errors (for example a variable used without being declared).
  {
    files: ['src/legacy/**/*.js', 'src/lib/**/*.js'],
    rules: {
      'no-unused-vars': 'off',
      'no-empty': 'off',
      'no-useless-escape': 'off',
      'no-cond-assign': 'off',
      'no-control-regex': 'off',
      'no-prototype-builtins': 'off',
      'no-fallthrough': 'off',
      'no-redeclare': 'off',
      'no-misleading-character-class': 'off',
      'no-useless-assignment': 'off',
      // Valid code that V4 relies on: a byte-order-mark in the CSV import regex,
      // repeated keys in the #debug test hook, and the V3.3 patches that wrap
      // eraseCascade / mergeCascade by reassigning them.
      'no-irregular-whitespace': 'off',
      'no-dupe-keys': 'off',
      'no-func-assign': 'off',
    },
  },

  // Node config files
  {
    files: ['*.config.js'],
    languageOptions: { globals: globals.node, sourceType: 'module' },
  },
];

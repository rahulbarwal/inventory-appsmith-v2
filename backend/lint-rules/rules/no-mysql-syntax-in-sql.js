import regex from 'eslint-plugin-regex';
import anyParser from 'any-eslint-parser';

export default {
  files: ['**/*.sql'],
  languageOptions: {
    parser: anyParser,
  },
  plugins: {
    regex,
  },
  rules: {
    'regex/invalid': [
      'error',
      [
        // INDEX
        {
          id: 'mysql-inline-index',
          regex: 'INDEX\\s+\\w+\\s*\\([^)]*\\)',
          flags: 'i',
          message:
            'Inline INDEX definitions inside CREATE TABLE are MySQL-only. Use a separate CREATE INDEX statement in Postgres.',
        },

        //  UUIDs
        {
          id: 'invalid-uuid-format',
          regex:
            "'(?![0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}')[0-9A-Za-z-]{36}'",
          message:
            'Invalid UUID literal: must be lowercase hex, version 1-5, and variant 8/9/a/b.',
        },
      ],
    ],
  },
};

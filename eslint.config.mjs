import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    rules: {
      // Забороняє використання process.env в коді
      // Замість process.env використовуємо fastify.config (через @fastify/env)
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "MemberExpression[object.name='process'][property.name='env']",
          message: 'Use fastify.config instead of process.env',
        },
      ],
    },
  },
];

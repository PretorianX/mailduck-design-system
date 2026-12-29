import type { Config } from 'jest';

const config: Config = {
  testEnvironment: 'jsdom',
  // Jest 30 treats .mjs files as tests. Keep the previous TypeScript-only match
  // so Node's native test runner continues to own .github/scripts/*.test.mjs.
  testMatch: ['**/?(*.)+(spec|test).[jt]s?(x)'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: 'tsconfig.test.json' }],
    // htmlparser2 12 and its parser stack are ESM-only. Jest 30 on Node 22
    // cannot require() them unless they are compiled to CommonJS.
    '^.+\\.js$': [
      '@swc/jest',
      {
        jsc: { parser: { syntax: 'ecmascript' } },
        module: { type: 'commonjs' },
      },
    ],
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(htmlparser2|domutils|domhandler|domelementtype|dom-serializer|entities)/)',
  ],
  moduleNameMapper: {
    '^@tokens/(.*)$': '<rootDir>/src/tokens/$1',
    '^@components/(.*)$': '<rootDir>/src/components/$1',
  },
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
};

export default config;

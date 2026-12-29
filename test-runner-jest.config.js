import { getJestConfig } from '@storybook/test-runner';

const testRunnerConfig = getJestConfig();

// htmlparser2 12 and its parser stack are ESM-only. The test runner's Jest
// cannot require() them on Node 22 unless they are compiled to CommonJS.
export default {
  ...testRunnerConfig,
  transform: {
    ...testRunnerConfig.transform,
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
};

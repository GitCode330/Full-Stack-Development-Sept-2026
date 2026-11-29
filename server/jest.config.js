module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/**/*.test.js'],
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/seed/**',
    '!src/config/**',
    '!src/server.js',
  ],
  coverageDirectory: 'coverage',
  testTimeout: 20000,
  verbose: true,
};
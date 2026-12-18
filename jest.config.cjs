// Jest runs the plain .jsx source directly: Babel handles the JSX and
// import syntax, while CSS and image imports map to a harmless stub.
module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.jsx'],
  testMatch: ['<rootDir>/src/**/*.test.jsx'],
  transform: {
    '^.+\\.jsx?$': 'babel-jest',
  },
  moduleNameMapper: {
    '/utils/env\\.jsx$': '<rootDir>/src/utils/env.mock.jsx',
    '\\.(css|less|scss)$': 'identity-obj-proxy',
    '\\.(jpg|jpeg|png|gif|svg|webp)$': 'identity-obj-proxy',
  },
};

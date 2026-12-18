// Used only by Jest — Vite compiles the app itself.
// The automatic JSX runtime means test files don't need to import React.
module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
};

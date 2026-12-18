// The only file that reads Vite environment variables (import.meta.env).
// Only variables starting with VITE_ reach the browser. Jest swaps this file
// for env.mock.jsx (see jest.config.cjs) because Jest cannot parse import.meta.
export const env = import.meta.env ?? {};

// Adds readable DOM matchers such as toBeInTheDocument() and toBeDisabled().
import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

// jsdom doesn't provide these, and React Router needs them on import.
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// jsdom has no fetch. Give every test a harmless default so the quote card
// (a real network call in the browser) never touches the internet. Tests that
// care about the API replace global.fetch themselves.
beforeEach(() => {
  global.fetch = jest.fn(() =>
    Promise.resolve({ ok: true, json: async () => ({ quote: 'Show up.', author: 'Test Coach' }) }),
  );
});

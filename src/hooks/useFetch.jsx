import { useCallback, useEffect, useState } from 'react';

// Tiny data-fetching hook: loading, error and retry in one place.
// status is 'loading' | 'success' | 'error'. Call retry() to try again.
export default function useFetch(url, pick = (json) => json) {
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!url) {
      setState({ status: 'error', data: null, error: 'No API address is set.' });
      return undefined;
    }
    const controller = new AbortController();
    setState({ status: 'loading', data: null, error: '' });

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`The server answered ${response.status}.`);
        return response.json();
      })
      .then((json) => setState({ status: 'success', data: pick(json), error: '' }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ status: 'error', data: null, error: error.message || 'Network problem.' });
      });

    // Cleanup cancels the request if the component leaves the screen.
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, retry };
}

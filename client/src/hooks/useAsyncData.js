import { useCallback, useEffect, useRef, useState } from 'react';
import { apiMessage } from '../lib/api';

/**
 * Small data-loading helper for public pages.
 *
 * The loader is kept in a ref so pages can pass an inline async function without
 * causing an endless fetch loop. Pass the values the request depends on in
 * `deps`, and call `reload()` after a change.
 */
export function useAsyncData(loader, deps = [], options = {}) {
  const { initialData = null, enabled = true } = options;
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState('');
  const loaderRef = useRef(loader);
  const mountedRef = useRef(true);
  const requestRef = useRef(0);

  loaderRef.current = loader;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const run = useCallback(async () => {
    if (!enabled) {
      setLoading(false);
      return null;
    }
    const requestId = requestRef.current + 1;
    requestRef.current = requestId;
    setLoading(true);
    setError('');
    try {
      const result = await loaderRef.current();
      if (mountedRef.current && requestRef.current === requestId) setData(result);
      return result;
    } catch (requestError) {
      if (mountedRef.current && requestRef.current === requestId) {
        setError(apiMessage(requestError, 'This content could not be loaded. Please try again.'));
      }
      return null;
    } finally {
      if (mountedRef.current && requestRef.current === requestId) setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled]);

  return { data, loading, error, reload: run, setData };
}

export function useDebouncedValue(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

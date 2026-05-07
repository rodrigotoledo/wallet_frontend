import { useCallback, useRef } from 'react';

export function useIdempotent() {
  const requestsRef = useRef(new Map());

  const generateKey = useCallback(() => {
    return crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  }, []);

  const executeWithIdempotency = useCallback(async (fn, key = null) => {
    const idempotencyKey = key || generateKey();

    // Check if this request was already executed
    if (requestsRef.current.has(idempotencyKey)) {
      return requestsRef.current.get(idempotencyKey);
    }

    try {
      const promise = fn(idempotencyKey);
      requestsRef.current.set(idempotencyKey, promise);
      const result = await promise;
      return result;
    } catch (error) {
      requestsRef.current.delete(idempotencyKey);
      throw error;
    }
  }, [generateKey]);

  const clearCache = useCallback(() => {
    requestsRef.current.clear();
  }, []);

  return { executeWithIdempotency, generateKey, clearCache };
}

import { useState, useCallback } from 'react';

export function useDoubleClickProtection(timeout = 1000) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (fn) => {
    if (isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await fn();
      return result;
    } catch (err) {
      setError(err.message || 'Erro ao executar operação');
      throw err;
    } finally {
      setTimeout(() => setIsLoading(false), timeout);
    }
  }, [isLoading, timeout]);

  const reset = useCallback(() => {
    setIsLoading(false);
    setError(null);
  }, []);

  return { execute, isLoading, error, reset };
}

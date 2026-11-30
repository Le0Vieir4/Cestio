import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

export function useShoppingData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const generation = useRef(0);
  const refresh = useCallback(async () => {
    const request = ++generation.current;
    try {
      const result = await load();
      if (request === generation.current) {
        setData(result);
        setError('');
      }
    } catch (cause) {
      if (request === generation.current) {
        setError(cause instanceof Error ? cause.message : 'Não foi possível carregar os dados.');
      }
    }
  }, [load]);
  useFocusEffect(useCallback(() => {
    void refresh();
    return () => { generation.current++; };
  }, [refresh]));
  return { data, error, setError, refresh };
}

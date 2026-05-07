import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export function useTransactions() {
  return useQuery({
    queryKey: ['transactions'],
    queryFn: async () => {
      try {
        const response = await api.getTransactions();
        return Array.isArray(response) ? response : [];
      } catch (error) {
        console.error('Failed to fetch transactions:', error);
        return [];
      }
    },
    staleTime: 1000 * 10, // 10s
    refetchOnWindowFocus: true,
    refetchInterval: 3000, // 3 seconds
    refetchIntervalInBackground: false,
  });
}

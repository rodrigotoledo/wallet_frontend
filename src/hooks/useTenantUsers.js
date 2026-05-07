import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export function useTenantUsers() {
  return useQuery({
    queryKey: ['tenant-users'],
    queryFn: async () => {
      return await api.getTenantUsers();
    },
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchOnWindowFocus: true,
    refetchInterval: 30000, // 30 seconds (menos frequente para usuários)
    refetchIntervalInBackground: false,
  });
}
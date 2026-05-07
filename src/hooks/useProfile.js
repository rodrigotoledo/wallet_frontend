import { useQuery } from '@tanstack/react-query';
import api from '../services/api';

export function useProfile() {
  return useQuery({
    queryKey: ['profile'],
    queryFn: () => api.profile(),
    refetchOnWindowFocus: true,
    refetchInterval: 3000, // 3 seconds
    refetchIntervalInBackground: false,
  });
}

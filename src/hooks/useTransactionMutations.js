import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { useIdempotent } from './useIdempotent';

export function useDepositMutation() {
  const queryClient = useQueryClient();
  const { generateKey } = useIdempotent();

  return useMutation({
    mutationFn: async (input) => {
      const { amount, idempotencyKey = generateKey() } =
        typeof input === 'object' ? input : { amount: input };

      return api.deposit(amount, idempotencyKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

export function useWithdrawalMutation() {
  const queryClient = useQueryClient();
  const { generateKey } = useIdempotent();

  return useMutation({
    mutationFn: async (input) => {
      const { amount, idempotencyKey = generateKey() } =
        typeof input === 'object' ? input : { amount: input };

      return api.withdrawal(amount, idempotencyKey);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}

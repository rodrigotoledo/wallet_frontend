import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api';
import { useIdempotent } from './useIdempotent';

export function useTransferMutation() {
  const queryClient = useQueryClient();
  const { generateKey } = useIdempotent();

  return useMutation({
    mutationFn: async ({ recipientId, amount, currency = 'USD', reference }) => {
      const idempotencyKey = generateKey();
      const response = await api.transfer({ recipientId, amount, currency, reference }, idempotencyKey);
      return response;
    },
    onSuccess: (transaction) => {
      const uniqueKey = transaction.id || transaction.reference || `temp-${Date.now()}`;

      queryClient.setQueryData(['profile'], (currentProfile) => {
        if (!currentProfile?.user) return currentProfile;

        return {
          ...currentProfile,
          user: {
            ...currentProfile.user,
            balance: transaction.balance,
          },
        };
      });
      queryClient.setQueryData(['transactions'], (current = []) => [
        {
          ...transaction,
          uniqueKey,
        },
        ...current.filter((item) => item.id !== transaction.id && item.uniqueKey !== uniqueKey),
      ]);
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      queryClient.invalidateQueries({ queryKey: ['transactions'] });
    },
  });
}
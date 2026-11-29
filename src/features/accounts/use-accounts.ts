import { useQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import type { Account } from '@/api/types';

export const accountsKey = ['accounts'] as const;

export function useAccounts() {
  return useQuery({
    queryKey: accountsKey,
    queryFn: async () => {
      const response = await api<{ data: Account[]; meta: { total_balance: string } }>('/accounts');

      return { accounts: response.data, totalBalance: response.meta.total_balance };
    },
  });
}
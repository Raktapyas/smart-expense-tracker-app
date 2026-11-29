import { useQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import type { Budget } from '@/api/types';

export const budgetsKey = ['budgets'] as const;

export function useBudgets() {
  return useQuery({
    queryKey: budgetsKey,
    queryFn: async () => {
      const response = await api<{ data: Budget[]; meta: { month: string } }>('/budgets');

      return { budgets: response.data, month: response.meta.month };
    },
  });
}
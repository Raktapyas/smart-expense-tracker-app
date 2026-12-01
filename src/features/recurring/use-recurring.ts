import { useQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import type { Recurring } from '@/api/types';

export const recurringKey = ['recurring'] as const;

export function useRecurring() {
  return useQuery({
    queryKey: recurringKey,
    queryFn: async () => (await api<{ data: Recurring[] }>('/recurring')).data,
  });
}
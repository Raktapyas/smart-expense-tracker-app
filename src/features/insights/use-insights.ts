import { useQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import type { InsightsReport } from '@/api/types';

export const insightsKey = ['insights'] as const;

export function useInsights() {
  return useQuery({
    queryKey: insightsKey,
    queryFn: async () => (await api<{ data: InsightsReport }>('/insights')).data,
  });
}
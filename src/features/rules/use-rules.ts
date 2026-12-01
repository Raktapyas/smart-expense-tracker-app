import { useQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import type { Rule } from '@/api/types';

export const rulesKey = ['rules'] as const;

export function useRules() {
  return useQuery({
    queryKey: rulesKey,
    queryFn: async () => (await api<{ data: Rule[] }>('/rules')).data,
  });
}
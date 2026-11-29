import { useQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import type { Category } from '@/api/types';

export const categoriesKey = ['categories'] as const;

export function useCategories() {
  return useQuery({
    queryKey: categoriesKey,
    queryFn: async () => (await api<{ data: Category[] }>('/categories')).data,
    staleTime: 5 * 60_000,
  });
}
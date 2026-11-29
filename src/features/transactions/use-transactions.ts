import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query';

import { api } from '@/api/client';
import type { TransactionPage, TransactionType } from '@/api/types';

export type RangeKey = 'this_month' | 'last_month' | 'last_30_days' | 'this_year' | 'all';

export const RANGE_OPTIONS: { value: RangeKey; label: string }[] = [
  { value: 'this_month', label: 'This month' },
  { value: 'last_month', label: 'Last month' },
  { value: 'last_30_days', label: 'Last 30 days' },
  { value: 'this_year', label: 'This year' },
  { value: 'all', label: 'All time' },
];

export type TransactionFilters = {
  range: RangeKey;
  type: '' | TransactionType;
  accountId: string;
  categoryId: string;
  q: string;
};

export const defaultFilters: TransactionFilters = {
  range: 'this_month',
  type: '',
  accountId: '',
  categoryId: '',
  q: '',
};

export function useTransactionList(filters: TransactionFilters) {
  return useInfiniteQuery({
    queryKey: ['transactions', filters],
    queryFn: ({ pageParam }) =>
      api<TransactionPage>('/transactions', {
        query: {
          range: filters.range,
          type: filters.type,
          account_id: filters.accountId,
          category_id: filters.categoryId,
          q: filters.q.trim(),
          page: pageParam,
          per_page: 20,
        },
      }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined,
    placeholderData: keepPreviousData,
  });
}
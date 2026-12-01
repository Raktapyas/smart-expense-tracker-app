import type { QueryClient } from '@tanstack/react-query';

/** Refresh the budget list and the dashboard (which shows the top budgets and the over-budget count). */
export function invalidateBudgets(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['budgets'] }),
    queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    queryClient.invalidateQueries({ queryKey: ['insights'] }),
  ]);
}
import type { QueryClient } from '@tanstack/react-query';

/** Refresh the rule list; also the data that changes when a rule recategorised existing transactions. */
export function invalidateRules(queryClient: QueryClient, transactionsChanged: boolean) {
  const keys = [['rules']];

  if (transactionsChanged) {
    keys.push(['transactions'], ['dashboard'], ['insights']);
  }

  return Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}
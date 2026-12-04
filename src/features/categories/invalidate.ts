import type { QueryClient } from '@tanstack/react-query';

/**
 * Refresh the category list. Deleting a category also changes everything that referenced it:
 * transactions and recurring schedules lose their category, budgets and smart rules are removed.
 */
export function invalidateCategories(queryClient: QueryClient, removed: boolean) {
  const keys: string[][] = [['categories']];

  if (removed) {
    keys.push(['transactions'], ['transaction'], ['dashboard'], ['budgets'], ['rules'], ['recurring'], ['insights']);
  }

  return Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
}

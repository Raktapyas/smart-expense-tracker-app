import type { QueryClient } from '@tanstack/react-query';

/** A schedule can create transactions immediately, so refresh everything that depends on them. */
export function invalidateRecurring(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: ['recurring'] }),
    queryClient.invalidateQueries({ queryKey: ['transactions'] }),
    queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    queryClient.invalidateQueries({ queryKey: ['accounts'] }),
    queryClient.invalidateQueries({ queryKey: ['insights'] }),
  ]);
}
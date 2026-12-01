import { useRouter } from 'expo-router';

type AppRouter = ReturnType<typeof useRouter>;

/** Opens the screen an insight's action points to ('budgets' or 'rules'). */
export function openInsightTarget(router: AppRouter, target: string): void {
  if (target === 'budgets') {
    router.push('/more/budgets');
  } else if (target === 'rules') {
    router.push('/more/rules');
  }
}
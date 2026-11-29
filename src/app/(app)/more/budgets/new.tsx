import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { api } from '@/api/client';
import { BudgetForm } from '@/features/budgets/budget-form';
import { invalidateBudgets } from '@/features/budgets/invalidate';

export default function NewBudgetScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return (
    <BudgetForm
      submitLabel="Save budget"
      onSubmit={async (payload) => {
        await api('/budgets', { method: 'POST', body: payload });
        void invalidateBudgets(queryClient);
        router.back();
      }}
    />
  );
}
import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { api } from '@/api/client';
import { FormScreen } from '@/components/form-screen';
import { AppText, Button, Card } from '@/components/ui';
import { BudgetForm } from '@/features/budgets/budget-form';
import { invalidateBudgets } from '@/features/budgets/invalidate';
import { useBudgets } from '@/features/budgets/use-budgets';
import { useColors } from '@/theme';

export default function EditBudgetScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const colors = useColors();
  const { data, isPending } = useBudgets();

  const budget = data?.budgets.find((candidate) => String(candidate.id) === id);

  if (isPending) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!budget) {
    return (
      <FormScreen>
        <Card>
          <AppText variant="error">This budget could not be found.</AppText>
          <Button title="Close" variant="secondary" onPress={() => router.back()} />
        </Card>
      </FormScreen>
    );
  }

  return (
    <BudgetForm
      key={budget.id}
      initial={budget}
      submitLabel="Save changes"
      onSubmit={async (payload) => {
        await api(`/budgets/${id}`, { method: 'PUT', body: payload });
        void invalidateBudgets(queryClient);
        router.back();
      }}
      onDelete={async () => {
        await api(`/budgets/${id}`, { method: 'DELETE' });
        void invalidateBudgets(queryClient);
        router.back();
      }}
    />
  );
}
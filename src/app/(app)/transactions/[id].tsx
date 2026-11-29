import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { api, ApiError } from '@/api/client';
import type { Transaction } from '@/api/types';
import { FormScreen } from '@/components/form-screen';
import { AppText, Button, Card } from '@/components/ui';
import { invalidateMoneyData } from '@/features/transactions/invalidate';
import { TransactionForm } from '@/features/transactions/transaction-form';
import { useColors } from '@/theme';

export default function EditTransactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const colors = useColors();

  const query = useQuery({
    queryKey: ['transaction', id],
    queryFn: async () => (await api<{ data: Transaction }>(`/transactions/${id}`)).data,
    staleTime: 0,
  });

  if (query.isPending) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (query.error || !query.data) {
    return (
      <FormScreen>
        <Card>
          <AppText variant="error">
            {query.error instanceof ApiError ? query.error.message : 'This transaction could not be loaded.'}
          </AppText>
          <Button title="Close" variant="secondary" onPress={() => router.back()} />
        </Card>
      </FormScreen>
    );
  }

  return (
    <TransactionForm
      key={query.data.id}
      initial={query.data}
      submitLabel="Save changes"
      onSubmit={async (payload) => {
        await api(`/transactions/${id}`, { method: 'PUT', body: payload });
        void invalidateMoneyData(queryClient);
        router.back();
      }}
      onDelete={async () => {
        await api(`/transactions/${id}`, { method: 'DELETE' });
        void invalidateMoneyData(queryClient);
        router.back();
      }}
    />
  );
}
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { api } from '@/api/client';
import { FormScreen } from '@/components/form-screen';
import { AppText, Card } from '@/components/ui';
import { useAccounts } from '@/features/accounts/use-accounts';
import { invalidateMoneyData } from '@/features/transactions/invalidate';
import { TransactionForm } from '@/features/transactions/transaction-form';
import { useColors } from '@/theme';

export default function NewTransactionScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const colors = useColors();
  const accounts = useAccounts();

  if (accounts.isPending) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (accounts.data && accounts.data.accounts.filter((account) => !account.is_archived).length === 0) {
    return (
      <FormScreen>
        <Card>
          <AppText variant="heading">Add an account first</AppText>
          <AppText variant="muted">
            Transactions belong to an account. Add one on the website for now; account management arrives in the app in
            the next step.
          </AppText>
        </Card>
      </FormScreen>
    );
  }

  return (
    <TransactionForm
      submitLabel="Save transaction"
      onSubmit={async (payload) => {
        await api('/transactions', { method: 'POST', body: payload });
        void invalidateMoneyData(queryClient);
        router.back();
      }}
    />
  );
}
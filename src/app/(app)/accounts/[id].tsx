import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { api } from '@/api/client';
import { FormScreen } from '@/components/form-screen';
import { AppText, Button, Card } from '@/components/ui';
import { AccountForm } from '@/features/accounts/account-form';
import { invalidateAccounts } from '@/features/accounts/invalidate';
import { useAccounts } from '@/features/accounts/use-accounts';
import { useColors } from '@/theme';

export default function EditAccountScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const colors = useColors();
  const { data, isPending } = useAccounts();

  const account = data?.accounts.find((candidate) => String(candidate.id) === id);

  if (isPending) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!account) {
    return (
      <FormScreen>
        <Card>
          <AppText variant="error">This account could not be found.</AppText>
          <Button title="Close" variant="secondary" onPress={() => router.back()} />
        </Card>
      </FormScreen>
    );
  }

  return (
    <AccountForm
      key={account.id}
      initial={account}
      submitLabel="Save changes"
      onSubmit={async (payload) => {
        await api(`/accounts/${id}`, { method: 'PUT', body: payload });
        void invalidateAccounts(queryClient);
        router.back();
      }}
      onToggleArchive={async () => {
        await api(`/accounts/${id}/archive`, { method: 'PATCH' });
        void invalidateAccounts(queryClient);
        router.back();
      }}
    />
  );
}
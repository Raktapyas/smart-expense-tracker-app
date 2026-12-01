import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { api } from '@/api/client';
import { FormScreen } from '@/components/form-screen';
import { AppText, Button, Card } from '@/components/ui';
import { invalidateRecurring } from '@/features/recurring/invalidate';
import { RecurringForm } from '@/features/recurring/recurring-form';
import { useRecurring } from '@/features/recurring/use-recurring';
import { useColors } from '@/theme';

export default function EditRecurringScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const colors = useColors();
  const { data, isPending } = useRecurring();

  const item = data?.find((candidate) => String(candidate.id) === id);

  if (isPending) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!item) {
    return (
      <FormScreen>
        <Card>
          <AppText variant="error">This recurring transaction could not be found.</AppText>
          <Button title="Close" variant="secondary" onPress={() => router.back()} />
        </Card>
      </FormScreen>
    );
  }

  return (
    <RecurringForm
      key={item.id}
      initial={item}
      submitLabel="Save changes"
      onSubmit={async (payload) => {
        await api(`/recurring/${id}`, { method: 'PUT', body: payload });
        void invalidateRecurring(queryClient);
        router.back();
      }}
      onDelete={async () => {
        await api(`/recurring/${id}`, { method: 'DELETE' });
        void invalidateRecurring(queryClient);
        router.back();
      }}
    />
  );
}
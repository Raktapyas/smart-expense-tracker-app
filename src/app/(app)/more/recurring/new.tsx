import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';

import { api } from '@/api/client';
import { invalidateRecurring } from '@/features/recurring/invalidate';
import { RecurringForm } from '@/features/recurring/recurring-form';

export default function NewRecurringScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return (
    <RecurringForm
      submitLabel="Save"
      onSubmit={async (payload) => {
        const response = await api<{ meta: { transactions_created: number } }>('/recurring', {
          method: 'POST',
          body: payload,
        });

        void invalidateRecurring(queryClient);
        router.back();

        const created = response.meta.transactions_created;

        if (created > 0) {
          Alert.alert('Saved', `${created} ${created === 1 ? 'transaction' : 'transactions'} that were already due ${created === 1 ? 'was' : 'were'} created.`);
        }
      }}
    />
  );
}
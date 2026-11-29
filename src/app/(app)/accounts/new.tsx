import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { api } from '@/api/client';
import { AccountForm } from '@/features/accounts/account-form';
import { invalidateAccounts } from '@/features/accounts/invalidate';

export default function NewAccountScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return (
    <AccountForm
      submitLabel="Save account"
      onSubmit={async (payload) => {
        await api('/accounts', { method: 'POST', body: payload });
        void invalidateAccounts(queryClient);
        router.back();
      }}
    />
  );
}
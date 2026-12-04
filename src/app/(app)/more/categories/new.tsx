import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';

import { api } from '@/api/client';
import { CategoryForm } from '@/features/categories/category-form';
import { invalidateCategories } from '@/features/categories/invalidate';

export default function NewCategoryScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return (
    <CategoryForm
      submitLabel="Save category"
      onSubmit={async (payload) => {
        await api('/categories', { method: 'POST', body: payload });
        void invalidateCategories(queryClient, false);
        router.back();
      }}
    />
  );
}

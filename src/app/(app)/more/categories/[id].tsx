import { useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { api } from '@/api/client';
import { FormScreen } from '@/components/form-screen';
import { AppText, Button, Card } from '@/components/ui';
import { CategoryForm } from '@/features/categories/category-form';
import { invalidateCategories } from '@/features/categories/invalidate';
import { useCategories } from '@/features/categories/use-categories';
import { useColors } from '@/theme';

export default function EditCategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const colors = useColors();
  const { data, isPending } = useCategories();

  const category = data?.find((candidate) => String(candidate.id) === id);

  if (isPending) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  if (!category || !category.is_custom) {
    return (
      <FormScreen>
        <Card>
          <AppText variant="error">This category could not be found or cannot be changed.</AppText>
          <Button title="Close" variant="secondary" onPress={() => router.back()} />
        </Card>
      </FormScreen>
    );
  }

  return (
    <CategoryForm
      key={category.id}
      initial={category}
      submitLabel="Save changes"
      onSubmit={async (payload) => {
        await api(`/categories/${id}`, { method: 'PUT', body: { name: payload.name, color: payload.color } });
        void invalidateCategories(queryClient, false);
        router.back();
      }}
      onDelete={async () => {
        await api(`/categories/${id}`, { method: 'DELETE' });
        void invalidateCategories(queryClient, true);
        router.back();
      }}
    />
  );
}

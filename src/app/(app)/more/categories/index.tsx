import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { ApiError } from '@/api/client';
import type { Category } from '@/api/types';
import { ScrollScreen } from '@/components/scroll-screen';
import { SectionCard } from '@/components/section-card';
import { AppText, Button, Card } from '@/components/ui';
import { useCategories } from '@/features/categories/use-categories';
import { useColors } from '@/theme';

const GROUPS = [
  { type: 'expense', label: 'Expense' },
  { type: 'income', label: 'Income' },
] as const;

function CategoryRow({ category, onPress }: { category: Category; onPress: () => void }) {
  const colors = useColors();
  const used = category.usage?.transactions ?? 0;

  const content = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: category.color ?? colors.muted }} />
      <View style={{ flex: 1 }}>
        <AppText style={{ fontWeight: '500' }}>{category.name}</AppText>
        <AppText variant="small">
          {category.is_custom ? 'Yours' : 'Built-in'} · {used} {used === 1 ? 'transaction' : 'transactions'}
        </AppText>
      </View>
      {category.is_custom ? (
        <Ionicons name="chevron-forward" size={18} color={colors.muted} />
      ) : (
        <Ionicons name="lock-closed-outline" size={16} color={colors.muted} />
      )}
    </View>
  );

  return category.is_custom ? (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
      {content}
    </Pressable>
  ) : (
    content
  );
}

export default function CategoriesScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data, error, isPending, isRefetching, refetch } = useCategories();

  const message = error instanceof ApiError ? error.message : error ? 'Something went wrong.' : null;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add category"
              hitSlop={8}
              onPress={() => router.push('/more/categories/new')}>
              <Ionicons name="add" size={28} color={colors.accent} />
            </Pressable>
          ),
        }}
      />
      <ScrollScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <AppText variant="muted">
          Built-in categories are shared by everyone and cannot be changed. Add your own for anything they do not cover.
        </AppText>

        {isPending ? <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} /> : null}

        {message ? (
          <Card>
            <AppText variant="error">{message}</AppText>
            <Button title="Try again" variant="secondary" onPress={() => void refetch()} />
          </Card>
        ) : null}

        {data
          ? GROUPS.map((group) => (
              <SectionCard key={group.type} title={`${group.label} categories`}>
                {data
                  .filter((category) => category.type === group.type)
                  .map((category) => (
                    <CategoryRow
                      key={category.id}
                      category={category}
                      onPress={() => router.push(`/more/categories/${category.id}`)}
                    />
                  ))}
              </SectionCard>
            ))
          : null}
      </ScrollScreen>
    </>
  );
}

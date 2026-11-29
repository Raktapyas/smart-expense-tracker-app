import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { ActivityIndicator, Pressable } from 'react-native';

import { ApiError } from '@/api/client';
import { BudgetProgress } from '@/components/budget-progress';
import { ScrollScreen } from '@/components/scroll-screen';
import { AppText, Button, Card } from '@/components/ui';
import { useBudgets } from '@/features/budgets/use-budgets';
import { formatMonth } from '@/lib/dates';
import { space, useColors } from '@/theme';

export default function BudgetsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data, error, isPending, isRefetching, refetch } = useBudgets();

  const message = error instanceof ApiError ? error.message : error ? 'Something went wrong.' : null;

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add budget"
              hitSlop={8}
              onPress={() => router.push('/more/budgets/new')}>
              <Ionicons name="add" size={28} color={colors.accent} />
            </Pressable>
          ),
        }}
      />
      <ScrollScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        {data ? <AppText variant="muted">Monthly limits · {formatMonth(data.month)}</AppText> : null}

        {isPending ? <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} /> : null}

        {message ? (
          <Card>
            <AppText variant="error">{message}</AppText>
            <Button title="Try again" variant="secondary" onPress={() => void refetch()} />
          </Card>
        ) : null}

        {data && data.budgets.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
            <AppText variant="heading">No budgets yet</AppText>
            <AppText variant="muted" style={{ textAlign: 'center' }}>
              Set a monthly limit overall or for a category to keep spending on track.
            </AppText>
            <Button title="Add your first budget" onPress={() => router.push('/more/budgets/new')} />
          </Card>
        ) : null}

        {data?.budgets.map((budget) => (
          <Pressable
            key={budget.id}
            accessibilityRole="button"
            onPress={() => router.push(`/more/budgets/${budget.id}`)}
            style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}>
            <Card>
              <BudgetProgress budget={budget} />
            </Card>
          </Pressable>
        ))}
      </ScrollScreen>
    </>
  );
}
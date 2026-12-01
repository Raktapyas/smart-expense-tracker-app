import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { Stack, useRouter } from 'expo-router';
import { ActivityIndicator, Alert, Pressable, View } from 'react-native';

import { api, ApiError } from '@/api/client';
import type { Recurring } from '@/api/types';
import { ScrollScreen } from '@/components/scroll-screen';
import { AppText, Button, Card } from '@/components/ui';
import { invalidateRecurring } from '@/features/recurring/invalidate';
import { useRecurring } from '@/features/recurring/use-recurring';
import { formatDay } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { space, useColors } from '@/theme';

export default function RecurringScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const colors = useColors();
  const { data, error, isPending, isRefetching, refetch } = useRecurring();

  const message = error instanceof ApiError ? error.message : error ? 'Something went wrong.' : null;

  async function toggle(item: Recurring) {
    try {
      await api(`/recurring/${item.id}/toggle`, { method: 'PATCH' });
      await invalidateRecurring(queryClient);
    } catch (caught) {
      Alert.alert(
        'Could not update',
        caught instanceof ApiError ? (caught.fieldError('ends_on') ?? caught.message) : 'Something went wrong.',
      );
    }
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add recurring transaction"
              hitSlop={8}
              onPress={() => router.push('/more/recurring/new')}>
              <Ionicons name="add" size={28} color={colors.accent} />
            </Pressable>
          ),
        }}
      />
      <ScrollScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
        <AppText variant="muted">
          Rent, salary, subscriptions: set them up once and they are recorded automatically on the due date.
        </AppText>

        {isPending ? <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} /> : null}

        {message ? (
          <Card>
            <AppText variant="error">{message}</AppText>
            <Button title="Try again" variant="secondary" onPress={() => void refetch()} />
          </Card>
        ) : null}

        {data && data.length === 0 ? (
          <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
            <AppText variant="heading">No recurring transactions yet</AppText>
            <AppText variant="muted" style={{ textAlign: 'center' }}>
              Add the payments and income that repeat so you never have to type them again.
            </AppText>
            <Button title="Add your first one" onPress={() => router.push('/more/recurring/new')} />
          </Card>
        ) : null}

        {data?.map((item) => {
          const isTransfer = item.type === 'transfer';
          const title = item.merchant || (isTransfer ? 'Transfer' : (item.category?.name ?? 'Uncategorised'));
          const where = isTransfer
            ? `${item.account?.name ?? ''} → ${item.transfer_account?.name ?? ''}`
            : [item.account?.name, item.category?.name ?? 'Uncategorised'].filter(Boolean).join(' · ');
          const amountColor = item.type === 'income' ? colors.income : item.type === 'expense' ? colors.expense : colors.text;
          const sign = item.type === 'income' ? '+' : item.type === 'expense' ? '−' : '';

          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              onPress={() => router.push(`/more/recurring/${item.id}`)}
              style={({ pressed }) => ({ opacity: item.status === 'Active' ? (pressed ? 0.8 : 1) : 0.7 })}>
              <Card>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <View style={{ flex: 1 }}>
                    <AppText numberOfLines={1} style={{ fontWeight: '600' }}>
                      {title}
                    </AppText>
                    <AppText variant="small" numberOfLines={1}>
                      {item.frequency_label} · {where}
                    </AppText>
                  </View>
                  <AppText style={{ color: amountColor, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
                    {sign}
                    {formatMoney(item.amount)}
                  </AppText>
                </View>

                <AppText variant="muted">
                  {item.status === 'Active' ? `Next: ${formatDay(item.next_run_on, true)}` : item.status}
                  {item.ends_on ? ` · Ends ${formatDay(item.ends_on, true)}` : ''}
                </AppText>

                <Button
                  title={item.is_active ? 'Pause' : 'Resume'}
                  variant="secondary"
                  onPress={() => void toggle(item)}
                />
              </Card>
            </Pressable>
          );
        })}
      </ScrollScreen>
    </>
  );
}
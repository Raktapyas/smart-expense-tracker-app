import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, View } from 'react-native';

import { ApiError } from '@/api/client';
import { ScrollScreen } from '@/components/scroll-screen';
import { AppText, Button, Card } from '@/components/ui';
import { useAccounts } from '@/features/accounts/use-accounts';
import { formatMoney } from '@/lib/money';
import { radius, space, useColors } from '@/theme';

export default function AccountsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data, error, isPending, isRefetching, refetch } = useAccounts();

  const message = error instanceof ApiError ? error.message : error ? 'Something went wrong.' : null;

  return (
    <ScrollScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="title">Accounts</AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add account"
          onPress={() => router.push('/accounts/new')}
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            backgroundColor: colors.accent,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Ionicons name="add" size={26} color={colors.accentText} />
        </Pressable>
      </View>

      {isPending ? <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} /> : null}

      {message ? (
        <Card>
          <AppText variant="error">{message}</AppText>
          <Button title="Try again" variant="secondary" onPress={() => void refetch()} />
        </Card>
      ) : null}

      {data ? (
        <>
          <Card>
            <AppText variant="muted">Total across active accounts</AppText>
            <AppText variant="title" style={{ fontVariant: ['tabular-nums'] }}>
              {formatMoney(data.totalBalance)}
            </AppText>
          </Card>

          {data.accounts.length === 0 ? (
            <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
              <AppText variant="heading">No accounts yet</AppText>
              <AppText variant="muted" style={{ textAlign: 'center' }}>
                Add your cash, bank, wallet or card to start tracking.
              </AppText>
              <Button title="Add your first account" onPress={() => router.push('/accounts/new')} />
            </Card>
          ) : (
            data.accounts.map((account) => {
              const tint = account.color ?? colors.muted;

              return (
                <Pressable
                  key={account.id}
                  accessibilityRole="button"
                  onPress={() => router.push(`/accounts/${account.id}`)}
                  style={({ pressed }) => ({ opacity: account.is_archived ? 0.55 : pressed ? 0.8 : 1 })}>
                  <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                    <View
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: radius.md,
                        backgroundColor: `${tint}33`,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}>
                      <Ionicons name="wallet-outline" size={22} color={tint} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppText numberOfLines={1} style={{ fontWeight: '600' }}>
                        {account.name}
                      </AppText>
                      <AppText variant="small">
                        {account.type_label}
                        {account.is_archived ? ' · Archived' : ''}
                      </AppText>
                    </View>
                    <AppText style={{ fontWeight: '600', fontVariant: ['tabular-nums'] }}>
                      {formatMoney(account.balance)}
                    </AppText>
                  </Card>
                </Pressable>
              );
            })
          )}
        </>
      ) : null}
    </ScrollScreen>
  );
}
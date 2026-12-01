import { useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';

import { ApiError } from '@/api/client';
import { ScrollScreen } from '@/components/scroll-screen';
import { SectionCard } from '@/components/section-card';
import { AppText, Button, Card } from '@/components/ui';
import { InsightsCard } from '@/features/dashboard/widgets';
import { openInsightTarget } from '@/features/insights/navigate';
import { useInsights } from '@/features/insights/use-insights';
import { formatMoney } from '@/lib/money';
import { space, useColors } from '@/theme';

export default function InsightsScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data, error, isPending, isRefetching, refetch } = useInsights();

  const message = error instanceof ApiError ? error.message : error ? 'Something went wrong.' : null;

  return (
    <ScrollScreen refreshing={isRefetching} onRefresh={() => void refetch()}>
      {data ? <AppText variant="muted">{data.period_label}</AppText> : null}

      {isPending ? <ActivityIndicator color={colors.accent} style={{ marginTop: 24 }} /> : null}

      {message ? (
        <Card>
          <AppText variant="error">{message}</AppText>
          <Button title="Try again" variant="secondary" onPress={() => void refetch()} />
        </Card>
      ) : null}

      {data && data.insights.length === 0 ? (
        <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
          <AppText variant="heading">Not enough data yet</AppText>
          <AppText variant="muted" style={{ textAlign: 'center' }}>
            Record a few transactions and insights about your spending will appear here.
          </AppText>
        </Card>
      ) : null}

      {data ? <InsightsCard insights={data.insights} onAction={(target) => openInsightTarget(router, target)} /> : null}

      {data && data.comparison.length > 0 ? (
        <SectionCard title="This month vs last month">
          {data.comparison.map((row) => {
            const changeColor =
              row.change === null || row.change === 0 ? colors.muted : row.change > 0 ? colors.expense : colors.income;

            return (
              <View key={row.name} style={{ gap: 2 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                  <AppText numberOfLines={1} style={{ flex: 1, fontWeight: '500' }}>
                    {row.name}
                  </AppText>
                  <AppText style={{ color: changeColor, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
                    {row.change === null ? '—' : `${row.change > 0 ? '+' : ''}${row.change}%`}
                  </AppText>
                </View>
                <AppText variant="small" style={{ fontVariant: ['tabular-nums'] }}>
                  {formatMoney(row.current)} now · {formatMoney(row.previous)} before
                </AppText>
              </View>
            );
          })}
          <AppText variant="small">Compared over the same days of each month. Transfers are not counted.</AppText>
        </SectionCard>
      ) : null}
    </ScrollScreen>
  );
}
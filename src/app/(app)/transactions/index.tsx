import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '@/api/client';
import type { TransactionType } from '@/api/types';
import { Chip } from '@/components/chip';
import { OptionPicker } from '@/components/option-picker';
import { TransactionRow } from '@/components/transaction-row';
import { AppText, Button, Card } from '@/components/ui';
import { useAccounts } from '@/features/accounts/use-accounts';
import { useCategories } from '@/features/categories/use-categories';
import {
  defaultFilters,
  RANGE_OPTIONS,
  TransactionFilters,
  useTransactionList,
} from '@/features/transactions/use-transactions';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { formatMoney } from '@/lib/money';
import { radius, space, useColors } from '@/theme';

const TYPE_FILTERS: { value: '' | TransactionType; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfer' },
];

function Separator() {
  const colors = useColors();

  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.line }} />;
}

export default function TransactionsScreen() {
  const router = useRouter();
  const colors = useColors();

  const [filters, setFilters] = useState<TransactionFilters>(defaultFilters);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 400);
  const activeFilters = useMemo(() => ({ ...filters, q: debouncedSearch }), [filters, debouncedSearch]);

  const query = useTransactionList(activeFilters);
  const accountsQuery = useAccounts();
  const categoriesQuery = useCategories();

  const rows = useMemo(() => query.data?.pages.flatMap((page) => page.data) ?? [], [query.data]);
  const totals = query.data?.pages[0]?.totals;
  const total = query.data?.pages[0]?.meta.total ?? 0;
  const rangeLabel = RANGE_OPTIONS.find((option) => option.value === filters.range)?.label ?? '';

  const isFiltered =
    filters.range !== defaultFilters.range || filters.type !== '' || filters.accountId !== '' || filters.categoryId !== '' || search !== '';

  const accountOptions = (accountsQuery.data?.accounts ?? []).map((account) => ({
    value: String(account.id),
    label: account.name,
    hint: account.is_archived ? 'Archived' : account.type_label,
    color: account.color,
  }));

  const categoryOptions = (categoriesQuery.data ?? []).map((category) => ({
    value: String(category.id),
    label: category.name,
    hint: category.type === 'income' ? 'Income' : 'Expense',
    color: category.color,
  }));

  const header = (
    <View style={{ gap: space.md, paddingBottom: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <AppText variant="title">Transactions</AppText>
          <AppText variant="muted">
            {rangeLabel} · {total} {total === 1 ? 'transaction' : 'transactions'}
          </AppText>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add transaction"
          onPress={() => router.push('/transactions/new')}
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

      {totals ? (
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Card style={{ flex: 1, padding: space.md, gap: 2 }}>
            <AppText variant="small">Income</AppText>
            <AppText
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ color: colors.income, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
              {formatMoney(totals.income)}
            </AppText>
          </Card>
          <Card style={{ flex: 1, padding: space.md, gap: 2 }}>
            <AppText variant="small">Spent</AppText>
            <AppText
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ color: colors.expense, fontWeight: '600', fontVariant: ['tabular-nums'] }}>
              {formatMoney(totals.expense)}
            </AppText>
          </Card>
        </View>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          backgroundColor: colors.surface2,
          borderColor: colors.line,
          borderWidth: 1,
          borderRadius: radius.md,
          paddingHorizontal: 12,
        }}>
        <Ionicons name="search-outline" size={18} color={colors.muted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search merchant or note"
          placeholderTextColor={colors.muted}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          style={{ flex: 1, color: colors.text, paddingVertical: 11, fontSize: 15 }}
        />
        {search ? (
          <Pressable hitSlop={8} onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {RANGE_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={filters.range === option.value}
            onPress={() => setFilters((current) => ({ ...current, range: option.value }))}
          />
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {TYPE_FILTERS.map((option) => (
          <Chip
            key={option.label}
            label={option.label}
            selected={filters.type === option.value}
            onPress={() => setFilters((current) => ({ ...current, type: option.value }))}
          />
        ))}
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <OptionPicker
          compact
          title="Filter by account"
          value={filters.accountId}
          options={accountOptions}
          clearLabel="All accounts"
          onChange={(value) => setFilters((current) => ({ ...current, accountId: value }))}
        />
        <OptionPicker
          compact
          title="Filter by category"
          value={filters.categoryId}
          options={categoryOptions}
          clearLabel="All categories"
          onChange={(value) => setFilters((current) => ({ ...current, categoryId: value }))}
        />
      </View>

      {isFiltered ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            setFilters(defaultFilters);
            setSearch('');
          }}>
          <AppText style={{ color: colors.accent, fontWeight: '500' }}>Reset filters</AppText>
        </Pressable>
      ) : null}
    </View>
  );

  const empty = query.isPending ? (
    <ActivityIndicator color={colors.accent} style={{ marginTop: 32 }} />
  ) : query.error ? (
    <Card>
      <AppText variant="error">
        {query.error instanceof ApiError ? query.error.message : 'Something went wrong.'}
      </AppText>
      <Button title="Try again" variant="secondary" onPress={() => void query.refetch()} />
    </Card>
  ) : (
    <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
      <AppText variant="heading">No transactions found</AppText>
      <AppText variant="muted" style={{ textAlign: 'center' }}>
        Try a different period or clear the filters, or record a new one.
      </AppText>
      <Button title="Add transaction" onPress={() => router.push('/transactions/new')} />
    </Card>
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={rows}
        keyExtractor={(transaction) => String(transaction.id)}
        renderItem={({ item }) => (
          <View style={{ paddingVertical: 10 }}>
            <TransactionRow transaction={item} onPress={() => router.push(`/transactions/${item.id}`)} />
          </View>
        )}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={header}
        ListEmptyComponent={empty as any}
        ListFooterComponent={
          query.isFetchingNextPage ? <ActivityIndicator color={colors.accent} style={{ marginVertical: 16 }} /> : undefined
        }
        refreshControl={
          <RefreshControl
            refreshing={query.isRefetching && !query.isFetchingNextPage}
            onRefresh={() => void query.refetch()}
            tintColor={colors.muted}
          />
        }
        onEndReached={() => {
          if (query.hasNextPage && !query.isFetchingNextPage) {
            void query.fetchNextPage();
          }
        }}
        onEndReachedThreshold={0.4}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: space.xl, paddingBottom: space.xxl }}
      />
    </SafeAreaView>
  );
}
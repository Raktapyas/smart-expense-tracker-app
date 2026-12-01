import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Switch, View } from 'react-native';

import { api, ApiError } from '@/api/client';
import type { Rule } from '@/api/types';
import { OptionPicker } from '@/components/option-picker';
import { ScrollScreen } from '@/components/scroll-screen';
import { SectionCard } from '@/components/section-card';
import { AppText, Button, Field } from '@/components/ui';
import { useCategories } from '@/features/categories/use-categories';
import { invalidateRules } from '@/features/rules/invalidate';
import { useRules } from '@/features/rules/use-rules';
import { useColors } from '@/theme';

export default function RulesScreen() {
  const queryClient = useQueryClient();
  const colors = useColors();
  const rules = useRules();
  const categories = useCategories();

  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [applyExisting, setApplyExisting] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const options = (categories.data ?? []).map((category) => ({
    value: String(category.id),
    label: category.name,
    hint: category.type === 'income' ? 'Income' : 'Expense',
    color: category.color,
  }));

  const fieldError = (field: string) => localErrors[field] ?? error?.fieldError(field);
  const hasFieldErrors = error !== null && Object.keys(error.errors).length > 0;

  async function addRule() {
    const problems: Record<string, string> = {};

    if (keyword.trim().length < 2) {
      problems.keyword = 'Enter at least 2 characters.';
    }

    if (!categoryId) {
      problems.category_id = 'Choose a category.';
    }

    setLocalErrors(problems);

    if (Object.keys(problems).length > 0) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const response = await api<{ data: Rule; meta: { applied_to_existing: number } }>('/rules', {
        method: 'POST',
        body: { keyword: keyword.trim(), category_id: Number(categoryId), apply_existing: applyExisting },
      });

      const applied = response.meta.applied_to_existing;

      setKeyword('');
      setCategoryId('');
      void invalidateRules(queryClient, applied > 0);

      if (applied > 0) {
        Alert.alert('Rule saved', `${applied} existing ${applied === 1 ? 'transaction was' : 'transactions were'} categorised.`);
      }
    } catch (caught) {
      setError(caught instanceof ApiError ? caught : new ApiError(0, 'Something went wrong. Please try again.'));
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete(rule: Rule) {
    Alert.alert('Delete rule', `Delete the rule for “${rule.keyword}”?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await api(`/rules/${rule.id}`, { method: 'DELETE' });
              await invalidateRules(queryClient, false);
            } catch (caught) {
              Alert.alert('Could not delete', caught instanceof ApiError ? caught.message : 'Something went wrong.');
            }
          })();
        },
      },
    ]);
  }

  return (
    <ScrollScreen refreshing={rules.isRefetching} onRefresh={() => void rules.refetch()}>
      <AppText variant="muted">
        When you add a transaction without a category, the app picks one for you: first from these rules, then from the
        category you used most for the same merchant.
      </AppText>

      <SectionCard title="Add a rule">
        <Field
          label="When the merchant contains"
          value={keyword}
          onChangeText={setKeyword}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="e.g. bhat-bhateni"
          error={fieldError('keyword')}
        />
        <OptionPicker
          label="Use category"
          title="Choose a category"
          value={categoryId}
          options={options}
          onChange={setCategoryId}
          placeholder="Choose a category"
          error={fieldError('category_id')}
        />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <AppText variant="muted" style={{ flex: 1 }}>
            Also apply to my existing uncategorised transactions
          </AppText>
          <Switch value={applyExisting} onValueChange={setApplyExisting} trackColor={{ true: colors.accent }} />
        </View>
        {error && !hasFieldErrors ? <AppText variant="error">{error.message}</AppText> : null}
        <Button title="Save rule" onPress={() => void addRule()} loading={busy} />
      </SectionCard>

      <SectionCard title="Your rules">
        {rules.isPending ? <ActivityIndicator color={colors.accent} /> : null}

        {rules.data && rules.data.length === 0 ? (
          <AppText variant="muted">No rules yet. Rules are optional; history-based suggestions work without them.</AppText>
        ) : null}

        {rules.data?.map((rule) => (
          <View key={rule.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <AppText>
                Merchant contains <AppText style={{ fontWeight: '600' }}>“{rule.keyword}”</AppText>
              </AppText>
              <AppText variant="small">
                → {rule.category?.name} ({rule.category?.type === 'income' ? 'Income' : 'Expense'})
              </AppText>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Delete rule" hitSlop={8} onPress={() => confirmDelete(rule)}>
              <Ionicons name="trash-outline" size={20} color={colors.expense} />
            </Pressable>
          </View>
        ))}
      </SectionCard>
    </ScrollScreen>
  );
}
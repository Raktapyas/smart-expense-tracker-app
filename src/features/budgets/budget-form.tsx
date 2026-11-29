import { useState } from 'react';
import { Alert } from 'react-native';

import { ApiError } from '@/api/client';
import type { Budget, BudgetPayload } from '@/api/types';
import { FormScreen } from '@/components/form-screen';
import { OptionPicker, type Option } from '@/components/option-picker';
import { AppText, Button, Field } from '@/components/ui';
import { useCategories } from '@/features/categories/use-categories';
import { useBudgets } from '@/features/budgets/use-budgets';
import { normalizeAmount, sanitizeAmount } from '@/lib/amount';

type Props = {
  initial?: Budget;
  submitLabel: string;
  onSubmit: (payload: BudgetPayload) => Promise<void>;
  onDelete?: () => Promise<void>;
};

export function BudgetForm({ initial, submitLabel, onSubmit, onDelete }: Props) {
  const categoriesQuery = useCategories();
  const budgetsQuery = useBudgets();

  const [categoryId, setCategoryId] = useState(initial?.category_id ? String(initial.category_id) : '');
  const [amount, setAmount] = useState(initial?.limit ?? '');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  // One budget per category: hide categories that already have one (except this budget's own).
  const taken = new Set(
    (budgetsQuery.data?.budgets ?? []).map((budget) => budget.category_id).filter((id): id is number => id !== null),
  );

  const options: Option[] = (categoriesQuery.data ?? [])
    .filter((category) => category.type === 'expense' && (!taken.has(category.id) || category.id === initial?.category_id))
    .map((category) => ({ value: String(category.id), label: category.name, color: category.color }));

  const fieldError = (field: string) => localErrors[field] ?? error?.fieldError(field);
  const hasFieldErrors = error !== null && Object.keys(error.errors).length > 0;

  function toApiError(caught: unknown): ApiError {
    return caught instanceof ApiError ? caught : new ApiError(0, 'Something went wrong. Please try again.');
  }

  async function submit() {
    const normalized = normalizeAmount(amount);
    const problems: Record<string, string> = {};

    if (!normalized || Number(normalized) <= 0) {
      problems.amount = 'Enter a limit greater than zero.';
    }

    setLocalErrors(problems);

    if (Object.keys(problems).length > 0) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      await onSubmit({ category_id: categoryId ? Number(categoryId) : null, amount: normalized });
    } catch (caught) {
      setError(toApiError(caught));
      setBusy(false);
    }
  }

  async function runDelete() {
    if (!onDelete) {
      return;
    }

    setBusy(true);

    try {
      await onDelete();
    } catch (caught) {
      setError(toApiError(caught));
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert('Delete budget', 'Delete this budget? Your transactions are not affected.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          void runDelete();
        },
      },
    ]);
  }

  return (
    <FormScreen>
      <OptionPicker
        label="Applies to"
        title="Choose what this budget covers"
        value={categoryId}
        options={options}
        onChange={setCategoryId}
        clearLabel="Overall (all spending)"
        error={fieldError('category_id')}
      />
      <AppText variant="small" style={{ marginTop: -8 }}>
        Choose &quot;Overall&quot; to limit everything you spend in a month, or pick one category.
      </AppText>

      <Field
        label="Monthly limit (Rs)"
        value={amount}
        onChangeText={(text) => setAmount(sanitizeAmount(text))}
        keyboardType="decimal-pad"
        placeholder="0.00"
        error={fieldError('amount')}
      />

      {error && !hasFieldErrors ? <AppText variant="error">{error.message}</AppText> : null}

      <Button title={submitLabel} onPress={() => void submit()} loading={busy} />

      {onDelete ? <Button title="Delete budget" variant="danger" onPress={confirmDelete} disabled={busy} /> : null}
    </FormScreen>
  );
}
import { useMemo, useState } from 'react';
import { Alert, Switch, View } from 'react-native';

import { ApiError } from '@/api/client';
import type { Frequency, Recurring, RecurringPayload, TransactionType } from '@/api/types';
import { DateField } from '@/components/date-field';
import { FormScreen } from '@/components/form-screen';
import { OptionPicker, type Option } from '@/components/option-picker';
import { Segmented } from '@/components/segmented';
import { AppText, Button, Field } from '@/components/ui';
import { useAccounts } from '@/features/accounts/use-accounts';
import { useCategories } from '@/features/categories/use-categories';
import { normalizeAmount, sanitizeAmount } from '@/lib/amount';
import { formatDay, todayIso } from '@/lib/dates';
import { useColors } from '@/theme';

type Props = {
  initial?: Recurring;
  submitLabel: string;
  onSubmit: (payload: RecurringPayload) => Promise<void>;
  onDelete?: () => Promise<void>;
};

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfer' },
];

const FREQUENCY_OPTIONS: { value: Frequency; label: string }[] = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export function RecurringForm({ initial, submitLabel, onSubmit, onDelete }: Props) {
  const colors = useColors();
  const accountsQuery = useAccounts();
  const categoriesQuery = useCategories();
  const editing = initial !== undefined;

  const [type, setType] = useState<TransactionType>(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(initial?.amount ?? '');
  const [accountId, setAccountId] = useState(initial ? String(initial.account_id) : '');
  const [toAccountId, setToAccountId] = useState(initial?.transfer_account_id ? String(initial.transfer_account_id) : '');
  const [categoryId, setCategoryId] = useState(initial?.category_id ? String(initial.category_id) : '');
  const [merchant, setMerchant] = useState(initial?.merchant ?? '');
  const [frequency, setFrequency] = useState<Frequency>(initial?.frequency ?? 'monthly');
  const [startsOn, setStartsOn] = useState(initial?.starts_on ?? todayIso());
  const [hasEnd, setHasEnd] = useState(Boolean(initial?.ends_on));
  const [endsOn, setEndsOn] = useState(initial?.ends_on ?? todayIso());
  const [note, setNote] = useState(initial?.note ?? '');

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const accounts = useMemo(
    () =>
      (accountsQuery.data?.accounts ?? []).filter(
        (account) =>
          !account.is_archived || account.id === initial?.account_id || account.id === initial?.transfer_account_id,
      ),
    [accountsQuery.data, initial],
  );

  // New schedules start on the first active account until the user picks another.
  const effectiveAccountId = accountId || (accounts[0] ? String(accounts[0].id) : '');

  const accountOptions: Option[] = accounts.map((account) => ({
    value: String(account.id),
    label: account.name,
    hint: account.is_archived ? 'Archived' : account.type_label,
    color: account.color,
  }));

  const categoryOptions: Option[] = (categoriesQuery.data ?? [])
    .filter((category) => category.type === type)
    .map((category) => ({ value: String(category.id), label: category.name, color: category.color }));

  const fieldError = (field: string) => localErrors[field] ?? error?.fieldError(field);
  const hasFieldErrors = error !== null && Object.keys(error.errors).length > 0;

  function toApiError(caught: unknown): ApiError {
    return caught instanceof ApiError ? caught : new ApiError(0, 'Something went wrong. Please try again.');
  }

  function changeType(next: TransactionType) {
    setType(next);
    setCategoryId('');
  }

  async function submit() {
    const normalized = normalizeAmount(amount);
    const problems: Record<string, string> = {};

    if (!normalized || Number(normalized) <= 0) {
      problems.amount = 'Enter an amount greater than zero.';
    }

    if (!effectiveAccountId) {
      problems.account_id = 'Choose an account.';
    }

    if (type === 'transfer') {
      if (!toAccountId) {
        problems.transfer_account_id = 'Choose the account to transfer to.';
      } else if (toAccountId === effectiveAccountId) {
        problems.transfer_account_id = 'Choose a different account.';
      }
    }

    if (hasEnd && endsOn < startsOn) {
      problems.ends_on = 'The end date must be on or after the start date.';
    }

    setLocalErrors(problems);

    if (Object.keys(problems).length > 0) {
      return;
    }

    setBusy(true);
    setError(null);

    const isTransfer = type === 'transfer';

    try {
      await onSubmit({
        type,
        frequency,
        account_id: Number(effectiveAccountId),
        transfer_account_id: isTransfer ? Number(toAccountId) : null,
        category_id: !isTransfer && categoryId ? Number(categoryId) : null,
        amount: normalized,
        starts_on: startsOn,
        ends_on: hasEnd ? endsOn : null,
        merchant: merchant.trim() || null,
        note: note.trim() || null,
      });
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
    Alert.alert('Delete recurring transaction', 'Transactions it already created are kept.', [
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
      {editing ? (
        <View style={{ gap: 4 }}>
          <AppText style={{ fontWeight: '600' }}>
            {initial.type.charAt(0).toUpperCase() + initial.type.slice(1)} · repeats{' '}
            {initial.frequency_label.toLowerCase()} from {formatDay(initial.starts_on, true)}
          </AppText>
          <AppText variant="small">
            The type, frequency and start date cannot be changed. Changes apply to future transactions only.
          </AppText>
        </View>
      ) : (
        <Segmented options={TYPE_OPTIONS} value={type} onChange={changeType} />
      )}

      <Field
        label="Amount (Rs)"
        value={amount}
        onChangeText={(text) => setAmount(sanitizeAmount(text))}
        keyboardType="decimal-pad"
        placeholder="0.00"
        error={fieldError('amount')}
      />

      <OptionPicker
        label={type === 'transfer' ? 'From account' : 'Account'}
        title="Choose an account"
        value={effectiveAccountId}
        options={accountOptions}
        onChange={setAccountId}
        placeholder="Choose an account"
        error={fieldError('account_id')}
      />

      {type === 'transfer' ? (
        <OptionPicker
          label="To account"
          title="Transfer to"
          value={toAccountId}
          options={accountOptions}
          onChange={setToAccountId}
          placeholder="Choose an account"
          error={fieldError('transfer_account_id')}
        />
      ) : null}

      <Field
        label="Merchant / payee (optional)"
        value={merchant}
        onChangeText={setMerchant}
        autoCapitalize="words"
        autoCorrect={false}
        placeholder="e.g. Landlord, Salary, Netflix"
        error={fieldError('merchant')}
      />

      {type !== 'transfer' ? (
        <OptionPicker
          label="Category"
          title="Choose a category"
          value={categoryId}
          options={categoryOptions}
          onChange={setCategoryId}
          clearLabel="Uncategorised"
          error={fieldError('category_id')}
        />
      ) : null}

      {!editing ? (
        <>
          <View style={{ gap: 6 }}>
            <AppText variant="muted">Repeats</AppText>
            <Segmented options={FREQUENCY_OPTIONS} value={frequency} onChange={setFrequency} />
            {fieldError('frequency') ? <AppText variant="error">{fieldError('frequency')}</AppText> : null}
          </View>

          <DateField label="Start date" value={startsOn} onChange={setStartsOn} error={fieldError('starts_on')} />
          <AppText variant="small" style={{ marginTop: -8 }}>
            If the start date is in the past, the missed transactions are created right away.
          </AppText>
        </>
      ) : null}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <AppText variant="muted" style={{ flex: 1 }}>
          Set an end date
        </AppText>
        <Switch value={hasEnd} onValueChange={setHasEnd} trackColor={{ true: colors.accent }} />
      </View>
      {hasEnd ? <DateField label="End date" value={endsOn} onChange={setEndsOn} error={fieldError('ends_on')} /> : null}

      <Field label="Note (optional)" value={note} onChangeText={setNote} multiline error={fieldError('note')} />

      {error && !hasFieldErrors ? <AppText variant="error">{error.message}</AppText> : null}

      <Button title={submitLabel} onPress={() => void submit()} loading={busy} />

      {onDelete ? (
        <Button title="Delete recurring transaction" variant="danger" onPress={confirmDelete} disabled={busy} />
      ) : null}
    </FormScreen>
  );
}
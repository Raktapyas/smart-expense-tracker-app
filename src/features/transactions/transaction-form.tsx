import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, TextInput } from 'react-native';

import { api, ApiError } from '@/api/client';
import type { Suggestion, Transaction, TransactionPayload, TransactionType } from '@/api/types';
import { DateField } from '@/components/date-field';
import { FormScreen } from '@/components/form-screen';
import { OptionPicker, type Option } from '@/components/option-picker';
import { Segmented } from '@/components/segmented';
import { AppText, Button, Field } from '@/components/ui';
import { useAccounts } from '@/features/accounts/use-accounts';
import { useCategories } from '@/features/categories/use-categories';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { todayIso } from '@/lib/dates';
import { radius, useColors } from '@/theme';

type Props = {
  initial?: Transaction;
  submitLabel: string;
  onSubmit: (payload: TransactionPayload) => Promise<void>;
  onDelete?: () => Promise<void>;
};

const TYPE_OPTIONS: { value: TransactionType; label: string }[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
  { value: 'transfer', label: 'Transfer' },
];

/** Digits and one decimal point, at most two decimals. Accepts a comma as the decimal separator. */
function sanitizeAmount(input: string): string {
  const cleaned = input.replace(',', '.').replace(/[^0-9.]/g, '');
  const [whole, ...rest] = cleaned.split('.');

  return rest.length === 0 ? whole : `${whole}.${rest.join('').slice(0, 2)}`;
}

function normalizeAmount(amount: string): string {
  const trimmed = amount.endsWith('.') ? amount.slice(0, -1) : amount;

  return trimmed.startsWith('.') ? `0${trimmed}` : trimmed;
}

export function TransactionForm({ initial, submitLabel, onSubmit, onDelete }: Props) {
  const colors = useColors();
  const accountsQuery = useAccounts();
  const categoriesQuery = useCategories();

  const [type, setType] = useState<TransactionType>(initial?.type ?? 'expense');
  const [amount, setAmount] = useState(initial?.amount ?? '');
  const [accountId, setAccountId] = useState(initial ? String(initial.account_id) : '');
  const [toAccountId, setToAccountId] = useState(initial?.transfer_account_id ? String(initial.transfer_account_id) : '');
  const [categoryId, setCategoryId] = useState(initial?.category_id ? String(initial.category_id) : '');
  const [merchant, setMerchant] = useState(initial?.merchant ?? '');
  const [date, setDate] = useState(initial?.occurred_on ?? todayIso());
  const [note, setNote] = useState(initial?.note ?? '');

  const [hint, setHint] = useState('');
  const [touched, setTouched] = useState(false);
  const [autoFilled, setAutoFilled] = useState(false);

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

  // New transactions start on the first active account.
  useEffect(() => {
    if (!accountId && accounts.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAccountId(String(accounts[0].id));
    }
  }, [accountId, accounts]);

  const accountOptions: Option[] = accounts.map((account) => ({
    value: String(account.id),
    label: account.name,
    hint: account.is_archived ? 'Archived' : account.type_label,
    color: account.color,
  }));

  const categoryOptions: Option[] = (categoriesQuery.data ?? [])
    .filter((category) => category.type === type)
    .map((category) => ({ value: String(category.id), label: category.name, color: category.color }));

  // Live category suggestion from the merchant, like the website: only when the user has not chosen one.
  const debouncedMerchant = useDebouncedValue(merchant, 500);
  const live = useRef({ categoryId, touched, autoFilled });

  useEffect(() => {
    live.current = { categoryId, touched, autoFilled };
  });

  useEffect(() => {
    const trimmed = debouncedMerchant.trim();
    const current = live.current;

    if (type === 'transfer' || current.touched || trimmed.length < 2 || (current.categoryId !== '' && !current.autoFilled)) {
      return undefined;
    }

    let cancelled = false;

    api<Suggestion>('/categorise', { query: { merchant: trimmed, type } })
      .then((suggestion) => {
        if (cancelled) {
          return;
        }

        if (suggestion.category_id) {
          setCategoryId(String(suggestion.category_id));
          setAutoFilled(true);
          setHint(
            `${suggestion.source === 'rule' ? 'Suggested by your rule' : 'Suggested from your history'}: ${suggestion.category_name}`,
          );
        } else if (live.current.autoFilled) {
          setCategoryId('');
          setAutoFilled(false);
          setHint('');
        }
      })
      .catch(() => {
        // Suggestions are optional.
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedMerchant, type]);

  function changeType(next: TransactionType) {
    setType(next);
    setCategoryId('');
    setHint('');
    setAutoFilled(false);
    setTouched(false);
  }

  function pickCategory(next: string) {
    setCategoryId(next);
    setTouched(true);
    setAutoFilled(false);
    setHint('');
  }

  const fieldError = (name: string) => localErrors[name] ?? error?.fieldError(name);
  const hasFieldErrors = error !== null && Object.keys(error.errors).length > 0;

  async function submit() {
    const normalized = normalizeAmount(amount);
    const problems: Record<string, string> = {};

    if (!normalized || Number(normalized) <= 0) {
      problems.amount = 'Enter an amount greater than zero.';
    }

    if (!accountId) {
      problems.account_id = 'Choose an account.';
    }

    if (type === 'transfer') {
      if (!toAccountId) {
        problems.transfer_account_id = 'Choose the account to transfer to.';
      } else if (toAccountId === accountId) {
        problems.transfer_account_id = 'Choose a different account.';
      }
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
        account_id: Number(accountId),
        transfer_account_id: isTransfer ? Number(toAccountId) : null,
        category_id: !isTransfer && categoryId ? Number(categoryId) : null,
        amount: normalized,
        occurred_on: date,
        merchant: merchant.trim() || null,
        note: note.trim() || null,
      });
    } catch (caught) {
      setError(caught instanceof ApiError ? caught : new ApiError(0, 'Something went wrong. Please try again.'));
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
      setError(caught instanceof ApiError ? caught : new ApiError(0, 'Something went wrong. Please try again.'));
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert('Delete transaction', 'Delete this transaction? This cannot be undone.', [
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
      <Segmented options={TYPE_OPTIONS} value={type} onChange={changeType} />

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
        value={accountId}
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
        placeholder="e.g. Bhat-Bhateni, Salary"
        error={fieldError('merchant')}
      />

      {type !== 'transfer' ? (
        <>
          <OptionPicker
            label="Category"
            title="Choose a category"
            value={categoryId}
            options={categoryOptions}
            onChange={pickCategory}
            clearLabel="Uncategorised"
            error={fieldError('category_id')}
          />
          {hint ? <AppText style={{ color: colors.accent, fontSize: 12, marginTop: -8 }}>{hint}</AppText> : null}
        </>
      ) : null}

      <DateField label="Date" value={date} onChange={setDate} error={fieldError('occurred_on')} />

      <>
        <AppText variant="muted">Note (optional)</AppText>
        <TextInput
          value={note}
          onChangeText={setNote}
          multiline
          placeholder="Anything worth remembering"
          placeholderTextColor={colors.muted}
          style={{
            backgroundColor: colors.surface2,
            color: colors.text,
            borderColor: colors.line,
            borderWidth: 1,
            borderRadius: radius.md,
            paddingHorizontal: 14,
            paddingTop: 12,
            paddingBottom: 12,
            minHeight: 80,
            fontSize: 16,
            textAlignVertical: 'top',
          }}
        />
        {fieldError('note') ? <AppText variant="error">{fieldError('note')}</AppText> : null}
      </>

      {error && !hasFieldErrors ? <AppText variant="error">{error.message}</AppText> : null}

      <Button title={submitLabel} onPress={() => void submit()} loading={busy} />

      {onDelete ? <Button title="Delete transaction" variant="danger" onPress={confirmDelete} disabled={busy} /> : null}
    </FormScreen>
  );
}
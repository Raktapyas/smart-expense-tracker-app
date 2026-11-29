import { useState } from 'react';
import { Alert } from 'react-native';

import { ApiError } from '@/api/client';
import type { Account, AccountPayload } from '@/api/types';
import { ColorSwatches, SWATCHES } from '@/components/color-swatches';
import { FormScreen } from '@/components/form-screen';
import { OptionPicker, type Option } from '@/components/option-picker';
import { AppText, Button, Field } from '@/components/ui';
import { normalizeAmount, sanitizeAmount } from '@/lib/amount';

type Props = {
  initial?: Account;
  submitLabel: string;
  onSubmit: (payload: AccountPayload) => Promise<void>;
  onToggleArchive?: () => Promise<void>;
};

const TYPE_OPTIONS: Option[] = [
  { value: 'cash', label: 'Cash' },
  { value: 'bank', label: 'Bank' },
  { value: 'card', label: 'Card' },
  { value: 'wallet', label: 'Wallet', hint: 'Mobile wallets such as eSewa or Khalti' },
  { value: 'savings', label: 'Savings' },
];

export function AccountForm({ initial, submitLabel, onSubmit, onToggleArchive }: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState(initial?.type ?? 'bank');
  const [openingBalance, setOpeningBalance] = useState(initial?.opening_balance ?? '0.00');
  const [color, setColor] = useState(initial?.color ?? SWATCHES[0]);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

  const fieldError = (field: string) => localErrors[field] ?? error?.fieldError(field);
  const hasFieldErrors = error !== null && Object.keys(error.errors).length > 0;

  function toApiError(caught: unknown): ApiError {
    return caught instanceof ApiError ? caught : new ApiError(0, 'Something went wrong. Please try again.');
  }

  async function submit() {
    const problems: Record<string, string> = {};
    const balance = normalizeAmount(openingBalance) || '0';

    if (!name.trim()) {
      problems.name = 'Enter a name for this account.';
    }

    if (!/^-?\d+(\.\d{1,2})?$/.test(balance)) {
      problems.opening_balance = 'Enter a valid amount.';
    }

    setLocalErrors(problems);

    if (Object.keys(problems).length > 0) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      await onSubmit({ name: name.trim(), type, opening_balance: balance, color });
    } catch (caught) {
      setError(toApiError(caught));
      setBusy(false);
    }
  }

  async function runToggleArchive() {
    if (!onToggleArchive) {
      return;
    }

    setBusy(true);

    try {
      await onToggleArchive();
    } catch (caught) {
      setError(toApiError(caught));
      setBusy(false);
    }
  }

  function confirmToggleArchive() {
    const archiving = !initial?.is_archived;

    Alert.alert(
      archiving ? 'Archive account' : 'Restore account',
      archiving
        ? 'Archived accounts are hidden from your total balance, but their transactions are kept. You can restore it any time.'
        : 'This account will count towards your total balance again.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: archiving ? 'Archive' : 'Restore',
          style: archiving ? 'destructive' : 'default',
          onPress: () => {
            void runToggleArchive();
          },
        },
      ],
    );
  }

  return (
    <FormScreen>
      <Field
        label="Account name"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        placeholder="e.g. Cash wallet, Nabil Bank"
        error={fieldError('name')}
      />

      <OptionPicker
        label="Type"
        title="Account type"
        value={type}
        options={TYPE_OPTIONS}
        onChange={setType}
        error={fieldError('type')}
      />

      <Field
        label="Opening balance (Rs)"
        value={openingBalance}
        onChangeText={(text) => setOpeningBalance(sanitizeAmount(text, true))}
        keyboardType="numbers-and-punctuation"
        placeholder="0.00"
        error={fieldError('opening_balance')}
      />
      <AppText variant="small" style={{ marginTop: -8 }}>
        Your balance today is this amount plus your transactions. Use a negative number for money you owe, such as a
        credit card.
      </AppText>

      <ColorSwatches value={color} onChange={setColor} />

      {error && !hasFieldErrors ? <AppText variant="error">{error.message}</AppText> : null}

      <Button title={submitLabel} onPress={() => void submit()} loading={busy} />

      {onToggleArchive ? (
        <Button
          title={initial?.is_archived ? 'Restore account' : 'Archive account'}
          variant="secondary"
          onPress={confirmToggleArchive}
          disabled={busy}
        />
      ) : null}
    </FormScreen>
  );
}
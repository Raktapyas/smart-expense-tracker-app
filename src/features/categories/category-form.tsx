import { useState } from 'react';
import { Alert, View } from 'react-native';

import { ApiError } from '@/api/client';
import type { Category, CategoryPayload } from '@/api/types';
import { ColorSwatches, SWATCHES } from '@/components/color-swatches';
import { FormScreen } from '@/components/form-screen';
import { Segmented } from '@/components/segmented';
import { AppText, Button, Field } from '@/components/ui';
import { deletionWarning } from '@/features/categories/deletion-warning';

type Props = {
  initial?: Category;
  submitLabel: string;
  onSubmit: (payload: CategoryPayload) => Promise<void>;
  onDelete?: () => Promise<void>;
};

const TYPE_OPTIONS: { value: 'expense' | 'income'; label: string }[] = [
  { value: 'expense', label: 'Expense' },
  { value: 'income', label: 'Income' },
];

export function CategoryForm({ initial, submitLabel, onSubmit, onDelete }: Props) {
  const editing = initial !== undefined;

  const [name, setName] = useState(initial?.name ?? '');
  const [type, setType] = useState<'expense' | 'income'>(initial?.type ?? 'expense');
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

    if (!name.trim()) {
      problems.name = 'Enter a name for this category.';
    }

    setLocalErrors(problems);

    if (Object.keys(problems).length > 0) {
      return;
    }

    setBusy(true);
    setError(null);

    try {
      await onSubmit({ name: name.trim(), type, color });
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
    if (!initial) {
      return;
    }

    Alert.alert(`Delete “${initial.name}”?`, deletionWarning(initial), [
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
      <Field
        label="Name"
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        placeholder="e.g. Pets, Tuition, Fuel"
        error={fieldError('name')}
      />

      {editing ? (
        <View style={{ gap: 4 }}>
          <AppText style={{ fontWeight: '600' }}>{initial.type === 'income' ? 'Income' : 'Expense'} category</AppText>
          <AppText variant="small">The type cannot be changed.</AppText>
        </View>
      ) : (
        <View style={{ gap: 6 }}>
          <AppText variant="muted">Type</AppText>
          <Segmented options={TYPE_OPTIONS} value={type} onChange={setType} />
          {fieldError('type') ? <AppText variant="error">{fieldError('type')}</AppText> : null}
        </View>
      )}

      <ColorSwatches value={color} onChange={setColor} />
      {fieldError('color') ? <AppText variant="error">{fieldError('color')}</AppText> : null}

      {error && !hasFieldErrors ? <AppText variant="error">{error.message}</AppText> : null}

      <Button title={submitLabel} onPress={() => void submit()} loading={busy} />

      {onDelete ? <Button title="Delete category" variant="danger" onPress={confirmDelete} disabled={busy} /> : null}
    </FormScreen>
  );
}

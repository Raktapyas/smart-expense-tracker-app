import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { radius, space, useColors } from '@/theme';

export type Option = { value: string; label: string; hint?: string; color?: string | null };

type Props = {
  label?: string;
  title?: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  placeholder?: string;
  /** When set, adds a first option with an empty value, e.g. "All accounts" or "Uncategorised". */
  clearLabel?: string;
  error?: string;
  compact?: boolean;
};

export function OptionPicker({
  label,
  title,
  value,
  options,
  onChange,
  placeholder = 'Select',
  clearLabel,
  error,
  compact = false,
}: Props) {
  const colors = useColors();
  const [open, setOpen] = useState(false);

  const all: Option[] = clearLabel ? [{ value: '', label: clearLabel }, ...options] : options;
  const selected = all.find((option) => option.value === value);

  function choose(next: string) {
    onChange(next);
    setOpen(false);
  }

  return (
    <View style={{ gap: 6, flex: compact ? 1 : undefined }}>
      {label ? <AppText variant="muted">{label}</AppText> : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          backgroundColor: colors.surface2,
          borderColor: error ? colors.expense : colors.line,
          borderWidth: 1,
          borderRadius: radius.md,
          paddingHorizontal: 14,
          paddingVertical: compact ? 9 : 12,
        }}>
        <AppText
          numberOfLines={1}
          style={{ flex: 1, fontSize: compact ? 14 : 16, color: selected ? colors.text : colors.muted }}>
          {selected ? selected.label : placeholder}
        </AppText>
        <Ionicons name="chevron-down" size={16} color={colors.muted} />
      </Pressable>

      {error ? <AppText variant="error">{error}</AppText> : null}

      <Modal visible={open} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setOpen(false)}>
        <SafeAreaView edges={['bottom']} style={{ flex: 1, backgroundColor: colors.bg }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: space.xl,
            }}>
            <AppText variant="heading">{title ?? label ?? 'Choose'}</AppText>
            <Pressable accessibilityRole="button" onPress={() => setOpen(false)}>
              <AppText style={{ color: colors.accent, fontWeight: '600' }}>Close</AppText>
            </Pressable>
          </View>

          <FlatList
            data={all}
            keyExtractor={(option) => option.value || 'none'}
            contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: space.xxl }}
            ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: colors.line }} />}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => choose(item.value)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 14 }}>
                {item.color ? (
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: item.color }} />
                ) : null}
                <View style={{ flex: 1 }}>
                  <AppText>{item.label}</AppText>
                  {item.hint ? <AppText variant="small">{item.hint}</AppText> : null}
                </View>
                {item.value === value ? <Ionicons name="checkmark" size={20} color={colors.accent} /> : null}
              </Pressable>
            )}
          />
        </SafeAreaView>
      </Modal>
    </View>
  );
}
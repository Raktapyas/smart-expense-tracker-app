import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';
import { radius, useColors } from '@/theme';

type SegmentOption<T extends string> = { value: T; label: string };

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const colors = useColors();

  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surface2,
        borderColor: colors.line,
        borderWidth: 1,
        borderRadius: radius.md,
        padding: 4,
        gap: 4,
      }}>
      {options.map((option) => {
        const selected = option.value === value;

        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={{
              flex: 1,
              alignItems: 'center',
              paddingVertical: 10,
              borderRadius: radius.sm,
              backgroundColor: selected ? colors.accent : 'transparent',
            }}>
            <AppText style={{ color: selected ? colors.accentText : colors.muted, fontWeight: '600', fontSize: 15 }}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
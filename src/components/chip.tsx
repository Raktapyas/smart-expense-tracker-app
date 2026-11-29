import { Pressable } from 'react-native';

import { AppText } from '@/components/ui';
import { useColors } from '@/theme';

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        backgroundColor: selected ? colors.accent : colors.surface2,
        borderColor: selected ? colors.accent : colors.line,
        borderWidth: 1,
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 8,
      }}>
      <AppText style={{ color: selected ? colors.accentText : colors.text, fontSize: 14, fontWeight: '500' }}>
        {label}
      </AppText>
    </Pressable>
  );
}
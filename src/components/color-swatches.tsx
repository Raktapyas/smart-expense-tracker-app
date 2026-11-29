import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useColors } from '@/theme';

export const SWATCHES = ['#10B981', '#3B82F6', '#8B5CF6', '#F97316', '#EC4899', '#EAB308', '#06B6D4', '#64748B'];

export function ColorSwatches({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  const colors = useColors();

  return (
    <View style={{ gap: 6 }}>
      <AppText variant="muted">Colour</AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {SWATCHES.map((swatch) => {
          const selected = swatch === value;

          return (
            <Pressable
              key={swatch}
              accessibilityRole="button"
              accessibilityLabel={`Colour ${swatch}`}
              accessibilityState={{ selected }}
              onPress={() => onChange(swatch)}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: swatch,
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: selected ? 3 : 0,
                borderColor: colors.text,
              }}>
              {selected ? <Ionicons name="checkmark" size={18} color="#ffffff" /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
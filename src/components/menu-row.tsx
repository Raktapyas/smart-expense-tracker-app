import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';
import { radius, space, useColors } from '@/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export function MenuRow({
  icon,
  title,
  hint,
  onPress,
  disabled = false,
}: {
  icon: IconName;
  title: string;
  hint?: string;
  onPress?: () => void;
  disabled?: boolean;
}) {
  const colors = useColors();

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: space.md,
        paddingVertical: 12,
        opacity: disabled ? 0.5 : pressed ? 0.7 : 1,
      })}>
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: radius.sm,
          backgroundColor: `${colors.accent}26`,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Ionicons name={icon} size={20} color={colors.accent} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText style={{ fontWeight: '500' }}>{title}</AppText>
        {hint ? <AppText variant="small">{hint}</AppText> : null}
      </View>
      {disabled ? null : <Ionicons name="chevron-forward" size={18} color={colors.muted} />}
    </Pressable>
  );
}
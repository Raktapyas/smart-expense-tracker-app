import { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { space, useColors } from '@/theme';

/** A scrolling form container for modal screens: keyboard-aware, no extra top inset. */
export function FormScreen({ children }: { children: ReactNode }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: space.xl, gap: space.lg, paddingBottom: insets.bottom + space.xxl }}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
      automaticallyAdjustKeyboardInsets>
      {children}
    </ScrollView>
  );
}
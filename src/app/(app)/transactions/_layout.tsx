import { Stack } from 'expo-router';

import { useColors } from '@/theme';

export default function TransactionsLayout() {
  const colors = useColors();

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.text,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.bg },
      }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="new" options={{ title: 'Add transaction', presentation: 'modal' }} />
      <Stack.Screen name="[id]" options={{ title: 'Edit transaction', presentation: 'modal' }} />
    </Stack>
  );
}
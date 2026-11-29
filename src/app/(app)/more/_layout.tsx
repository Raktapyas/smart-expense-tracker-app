import { Stack } from 'expo-router';

import { useColors } from '@/theme';

export default function MoreLayout() {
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
      <Stack.Screen name="budgets/index" options={{ title: 'Budgets' }} />
      <Stack.Screen name="budgets/new" options={{ title: 'Add budget', presentation: 'modal' }} />
      <Stack.Screen name="budgets/[id]" options={{ title: 'Edit budget', presentation: 'modal' }} />
    </Stack>
  );
}
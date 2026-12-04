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
      <Stack.Screen name="insights" options={{ title: 'Insights' }} />
      <Stack.Screen name="rules" options={{ title: 'Smart rules' }} />
      <Stack.Screen name="recurring/index" options={{ title: 'Recurring' }} />
      <Stack.Screen name="recurring/new" options={{ title: 'Add recurring', presentation: 'modal' }} />
      <Stack.Screen name="recurring/[id]" options={{ title: 'Edit recurring', presentation: 'modal' }} />
      <Stack.Screen name="categories/index" options={{ title: 'Categories' }} />
      <Stack.Screen name="categories/new" options={{ title: 'Add category', presentation: 'modal' }} />
      <Stack.Screen name="categories/[id]" options={{ title: 'Edit category', presentation: 'modal' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings' }} />
    </Stack>
  );
}
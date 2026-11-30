import { Stack } from 'expo-router/stack';

import { useTheme } from '@/hooks/use-theme';

export function TabStack({ title }: { title: string }) {
  const colors = useTheme();

  return (
    <Stack screenOptions={{ contentStyle: { backgroundColor: colors.canvas },
      headerStyle: { backgroundColor: colors.canvas }, headerTintColor: colors.textPrimary,
      headerShadowVisible: false }}>
      <Stack.Screen name="index" options={{ title }} />
    </Stack>
  );
}

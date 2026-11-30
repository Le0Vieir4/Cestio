import { Text, View } from 'react-native';

import { Spacing, Typography } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function EmptyState({ title, description }: { title: string; description: string }) {
  const colors = useTheme();

  return (
    <View style={{ flex: 1, paddingHorizontal: Spacing.five, paddingTop: Spacing.eight,
      gap: Spacing.two, backgroundColor: colors.canvas }}>
      <Text accessibilityRole="header" style={{ ...Typography.sectionHeading, color: colors.textPrimary }}>
        {title}
      </Text>
      <Text style={{ ...Typography.body, color: colors.textSecondary }}>{description}</Text>
    </View>
  );
}

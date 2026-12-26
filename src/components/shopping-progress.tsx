import { View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export function ShoppingProgress({ checked, total, onGreen = false }: {
  checked: number; total: number; onGreen?: boolean;
}) {
  const colors = useTheme();
  if (!total) return null;
  // The adjacent text already announces the exact counts.
  return <View accessible={false} style={{ height: 5, borderRadius: 3, overflow: 'hidden',
    backgroundColor: onGreen ? colors.borderStrong : colors.surfaceSubtle }}>
    <View style={{ height: 5, width: `${checked / total * 100}%`, borderRadius: 3,
      backgroundColor: onGreen ? colors.financialSecondary : colors.actionPrimary }} />
  </View>;
}

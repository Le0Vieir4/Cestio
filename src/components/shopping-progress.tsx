import { Host, LinearProgressIndicator } from '@expo/ui/jetpack-compose';
import { fillMaxWidth } from '@expo/ui/jetpack-compose/modifiers';
import { View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export function ShoppingProgress({ checked, total, onGreen = false }: {
  checked: number; total: number; onGreen?: boolean;
}) {
  const colors = useTheme();
  if (!total) return null;
  // The adjacent text already announces the exact counts.
  return <View importantForAccessibility="no-hide-descendants" pointerEvents="none">
    <Host style={{ height: 5, width: '100%' }}>
      <LinearProgressIndicator modifiers={[fillMaxWidth()]} progress={checked / total}
        color={onGreen ? colors.financialSecondary : colors.actionPrimary}
        trackColor={onGreen ? colors.financialTrack : colors.surfaceSubtle} drawStopIndicator={{ stopSize: 0 }} />
    </Host>
  </View>;
}

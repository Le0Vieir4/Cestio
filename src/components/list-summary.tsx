import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { ShoppingIcon } from '@/components/shopping-icon';
import { ShoppingProgress } from '@/components/shopping-progress';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, type summarize } from '@/features/shopping/calculations';
import { useTheme } from '@/hooks/use-theme';

type Totals = ReturnType<typeof summarize>;
export type Filter = 'all' | 'pending' | 'checked';

export function CartSummary({ totals }: { totals: Totals }) {
  const colors = useTheme();
  const { height, fontScale } = useWindowDimensions();
  const compact = height / fontScale < 540;
  const amount = formatMoney(totals.cartCents);
  return <View style={{ backgroundColor: colors.financialSurface, gap: Spacing.two,
    paddingHorizontal: Spacing.five, paddingVertical: compact ? Spacing.two : Spacing.three }}>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
      justifyContent: 'space-between', columnGap: Spacing.two }}>
      <View style={{ flexDirection: 'row', gap: Spacing.two, alignItems: 'center' }}>
        <ShoppingIcon name="shopping_cart" color={colors.financialSecondary} size={22} />
        <Text style={{ ...Typography.body, color: colors.onFinancialSurface }}>No carrinho</Text>
      </View>
      <Text selectable accessibilityLabel={`No carrinho ${amount}`} accessibilityLiveRegion="polite"
        style={{ ...(compact ? Typography.sectionHeading : Typography.screenHeading), marginLeft: 'auto',
          textAlign: 'right', color: colors.onFinancialSurface, fontVariant: ['tabular-nums'] }}>{amount}</Text>
    </View>
    {!!totals.totalCount && <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
      <View style={{ flex: 1 }}>
        <ShoppingProgress checked={totals.checkedCount} total={totals.totalCount} onGreen />
      </View>
      <Text style={{ ...Typography.label, color: colors.financialSecondary, flexShrink: 1 }}>
        {totals.checkedCount} de {totals.totalCount} {totals.totalCount === 1 ? 'item marcado' : 'itens marcados'}
      </Text>
    </View>}
  </View>;
}

export function Estimates({ totals }: { totals: Totals }) {
  const colors = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const estimates = [
    { name: 'Planejado', cents: totals.plannedCents, missing: totals.missingPrices, count: totals.totalCount },
    { name: 'Restante', cents: totals.remainingCents, missing: totals.missingRemainingPrices, count: totals.totalCount - totals.checkedCount },
    { name: 'Projeção', cents: totals.projectedCents, missing: totals.missingRemainingPrices, count: totals.totalCount },
  ];
  const widest = Math.max(...estimates.map(entry => formatMoney(entry.cents).length));
  const columns = (width - Spacing.five * 2 - Spacing.two * 2) / fontScale >= 3 * Math.max(122, widest * 10);
  return <View style={{ gap: Spacing.two }}>
    <View style={{ flexDirection: columns ? 'row' : 'column', gap: Spacing.two }}>
      {estimates.map(({ name, cents, missing, count }) => {
        const unknown = missing > 0 && missing === count;
        const value = unknown ? '—' : formatMoney(cents);
        return <View key={name} accessible
          accessibilityLabel={`${name}: ${unknown ? 'sem estimativa' : value}${missing ? ', parcial' : ''}`}
          style={columns ? { flex: 1, gap: Spacing.one } : {
            flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: Spacing.two,
          }}>
          <Text style={{ ...Typography.label, color: colors.textSecondary }}>{name}{missing ? ' (parcial)' : ''}</Text>
          <Text style={{ ...Typography.body, fontWeight: '700', fontVariant: ['tabular-nums'],
            color: colors.textPrimary, textAlign: columns ? 'left' : 'right' }}>{value}</Text>
        </View>;
      })}
    </View>
    {totals.missingPrices > 0 && <Text style={{ ...Typography.label, color: colors.warning }}>
      {totals.missingPrices} {totals.missingPrices === 1 ? 'item sem preço estimado' : 'itens sem preço estimado'}
    </Text>}
  </View>;
}

const filters = [['all', 'Todos'], ['pending', 'Pendentes'], ['checked', 'Marcados']] as const;

export function ItemFilters({ value, onChange }: { value: Filter; onChange: (filter: Filter) => void }) {
  return <SegmentedFilter options={filters} label="Filtrar itens" testID="items-filter" value={value} onChange={onChange} />;
}

export function SegmentedFilter<T extends string>({ options, label, testID, value, onChange }: {
  options: readonly (readonly [T, string])[]; label: string; testID: string; value: T; onChange: (key: T) => void;
}) {
  const colors = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const vertical = width / fontScale < options.length * 115;
  return <View accessible accessibilityRole="radiogroup" accessibilityLabel={label}
    style={{ flexDirection: vertical ? 'column' : 'row', backgroundColor: colors.surfaceSubtle,
      padding: Spacing.one, borderRadius: 16 }}>
    {options.map(([key, text]) => {
      const active = key === value;
      return <Pressable key={key} testID={`${testID}-${key}`} accessibilityRole="radio"
        accessibilityState={{ checked: active }} onPress={() => onChange(key)}
        style={({ pressed }) => ({ flex: vertical ? undefined : 1, minHeight: 48,
          flexDirection: 'row', gap: Spacing.one, alignItems: 'center', justifyContent: 'center',
          borderRadius: 12, opacity: pressed ? 0.75 : 1,
          backgroundColor: active ? colors.surface : 'transparent' })}>
        {active && <ShoppingIcon name="check" color={colors.actionPrimary} size={16} />}
        <Text style={{ ...Typography.label, color: active ? colors.actionPrimary : colors.textSecondary,
          flexShrink: 1, fontWeight: active ? '700' : '500' }}>{text}</Text>
      </Pressable>;
    })}
  </View>;
}

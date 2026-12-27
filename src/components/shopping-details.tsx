import type { AndroidSymbol } from 'expo-symbols';
import { Pressable, Text, View } from 'react-native';

import { ShoppingIcon } from '@/components/shopping-icon';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, type summarize } from '@/features/shopping/calculations';
import { useTheme } from '@/hooks/use-theme';

export function DetailRow({ label, value }: { label: string; value: string | number }) {
  const colors = useTheme();
  return <View accessible style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline',
    justifyContent: 'space-between', columnGap: Spacing.three, rowGap: Spacing.one }}>
    <Text style={{ ...Typography.body, color: colors.textSecondary }}>{label}</Text>
    <Text selectable style={{ ...Typography.body, fontWeight: '600', fontVariant: ['tabular-nums'],
      marginLeft: 'auto', maxWidth: '100%', textAlign: 'right', color: colors.textPrimary }}>{value}</Text>
  </View>;
}

export function ActionRow({ icon, label, hint, onPress, disabled }: {
  icon: AndroidSymbol; label: string; hint?: string; onPress?: () => void; disabled?: boolean;
}) {
  const colors = useTheme();
  const content = <>
    <View style={{ padding: Spacing.two, backgroundColor: colors.surfaceSubtle, borderRadius: 12 }}>
      <ShoppingIcon name={icon} color={colors.actionPrimary} />
    </View>
    <View style={{ flex: 1, gap: Spacing.one }}>
      <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{label}</Text>
      {hint && <Text style={{ ...Typography.label, color: colors.textSecondary }}>{hint}</Text>}
    </View>
    {onPress && <ShoppingIcon name="chevron_right" color={colors.textSecondary} />}
  </>;
  const row = { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, minHeight: 52 } as const;
  if (!onPress) return <View style={row}>{content}</View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint}
    disabled={disabled} accessibilityState={{ disabled: !!disabled }} onPress={onPress}
    style={({ pressed }) => [row, { opacity: disabled || pressed ? 0.6 : 1 }]}>{content}</Pressable>;
}

export function EmptyState({ icon, title, description }: { icon: AndroidSymbol; title: string; description: string }) {
  const colors = useTheme();
  return <View style={{ paddingVertical: Spacing.six, gap: Spacing.two, alignItems: 'center' }}>
    <ShoppingIcon name={icon} size={38} color={colors.actionPrimary} />
    <Text accessibilityRole="header" style={{ ...Typography.sectionHeading, color: colors.textPrimary, textAlign: 'center' }}>{title}</Text>
    <Text style={{ ...Typography.body, color: colors.textSecondary, textAlign: 'center' }}>{description}</Text>
  </View>;
}

export function AmountPanel({ icon, title, label, cents, caption, changeMonth }: {
  icon: AndroidSymbol; title: string; label: string; cents: number; caption: string;
  changeMonth?: (offset: number) => void;
}) {
  const colors = useTheme();
  return <View style={{ backgroundColor: colors.financialSurface, padding: Spacing.five, borderRadius: 20, gap: Spacing.three }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
      <ShoppingIcon name={icon} color={colors.financialSecondary} size={20} />
      <Text style={{ ...Typography.label, color: colors.financialSecondary, flex: 1 }}>{title}</Text>
      {changeMonth && ([-1, 1] as const).map(offset =>
        <Pressable key={offset} accessibilityRole="button" accessibilityLabel={offset < 0 ? 'Mês anterior' : 'Próximo mês'}
          onPress={() => changeMonth(offset)}
          style={({ pressed }) => ({ width: 48, height: 48, alignItems: 'center', justifyContent: 'center',
            borderRadius: 24, backgroundColor: pressed ? colors.financialTrack : 'transparent' })}>
          <ShoppingIcon name={offset < 0 ? 'chevron_left' : 'chevron_right'} color={colors.onFinancialSurface} size={26} />
        </Pressable>)}
    </View>
    <View style={{ gap: Spacing.one }}>
      <Text style={{ ...Typography.body, color: colors.onFinancialSurface }}>{label}</Text>
      <Text selectable style={{ ...Typography.amount, fontVariant: ['tabular-nums'], color: colors.onFinancialSurface }}>
        {formatMoney(cents)}
      </Text>
    </View>
    <Text style={{ ...Typography.label, color: colors.onFinancialSurface }}>{caption}</Text>
  </View>;
}

export function MonthlySummary({ month, cents, count, changeMonth }: {
  month: string; cents: number; count: number; changeMonth?: (offset: number) => void;
}) {
  return <AmountPanel icon="calendar_month" title={month[0].toLocaleUpperCase('pt-BR') + month.slice(1)}
    label="Total gasto no mês" cents={cents} changeMonth={changeMonth}
    caption={count === 0 ? 'Nenhuma compra finalizada' : `${count} ${count === 1 ? 'compra finalizada' : 'compras finalizadas'}`} />;
}

export function PurchaseSummary({ totals, title, finalized = false }: {
  totals: ReturnType<typeof summarize>; title: string; finalized?: boolean;
}) {
  const colors = useTheme();
  const pending = totals.totalCount - totals.checkedCount;
  const partial = totals.missingPrices ? ' (parcial)' : '';
  const unknown = totals.missingPrices === totals.totalCount;
  return <>
    <AmountPanel icon={finalized ? 'receipt_long' : 'shopping_cart'} title={title}
      label={finalized ? 'Total pago' : 'No carrinho'} cents={totals.cartCents}
      caption={`${totals.checkedCount} ${totals.checkedCount === 1 ? 'item marcado' : 'itens marcados'} · ${pending} ${pending === 1 ? 'pendente' : 'pendentes'}`} />
    <View style={{ gap: Spacing.two }}>
      <DetailRow label={`Planejado${partial}`} value={unknown ? 'Sem estimativa' : formatMoney(totals.plannedCents)} />
      <DetailRow label={`Diferença${partial}`} value={unknown ? '—' : formatMoney(totals.cartCents - totals.plannedCents)} />
      {!!totals.missingPrices && <Text style={{ ...Typography.label, color: colors.warning }}>
        {totals.missingPrices} {totals.missingPrices === 1 ? 'item sem preço estimado' : 'itens sem preço estimado'}
      </Text>}
    </View>
  </>;
}

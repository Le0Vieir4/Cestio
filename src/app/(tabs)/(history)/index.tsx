import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { EmptyState, MonthlySummary } from '@/components/shopping-details';
import { ShoppingIcon } from '@/components/shopping-icon';
import { ActionButton, Body, ErrorMessage, Heading, LoadingScreen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { displayDate, formatMoney, localDate } from '@/features/shopping/calculations';
import { getHistory, getMonthlyCartTotals } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

function shiftMonth(month: string, offset: number) {
  const [year, number] = month.split('-').map(Number);
  const shifted = new Date(year, number - 1 + offset, 1);
  return `${shifted.getFullYear()}-${String(shifted.getMonth() + 1).padStart(2, '0')}`;
}

export default function HistoryScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const [month, setMonth] = useState(localDate().slice(0, 7));
  const load = useCallback(async () => {
    const [lists, totals] = await Promise.all([getHistory(db, month), getMonthlyCartTotals(db, month)]);
    const purchases = lists.map(list => ({ ...list, amount: totals.get(list.id) ?? 0 }));
    return { month, lists: purchases, total: purchases.reduce((sum, list) => sum + list.amount, 0) };
  }, [db, month]);
  const { data, error, refresh } = useShoppingData(load);
  const currentData = data?.month === month ? data : null;
  const monthText = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1)
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  if (!data && !error) return <LoadingScreen />;
  return <FlatList data={error ? [] : currentData?.lists ?? []} keyExtractor={(list) => list.id}
    contentInsetAdjustmentBehavior="automatic" style={{ flex: 1, backgroundColor: colors.canvas }}
    contentContainerStyle={{ paddingHorizontal: Spacing.five, paddingTop: Spacing.two,
      paddingBottom: Spacing.eight, flexGrow: 1, gap: Spacing.three }}
    ListHeaderComponent={<View style={{ gap: Spacing.five }}>
      {error ? <ErrorMessage message={error} onRetry={() => void refresh()} /> : currentData && <>
        <MonthlySummary month={monthText} count={currentData.lists.length}
          cents={currentData.total}
          changeMonth={offset => setMonth(previous => shiftMonth(previous, offset))} />
        {!!currentData.lists.length && <Heading>Compras finalizadas</Heading>}
      </>}
    </View>}
    ListEmptyComponent={!error ? <View style={{ marginTop: Spacing.four, gap: Spacing.four }}>
      {currentData ? <EmptyState icon="receipt_long" title="Sem compras neste mês"
        description="Escolha outro mês ou finalize uma compra para vê-la aqui." /> : <Body muted>Buscando compras…</Body>}
      {currentData && <ActionButton label="Voltar ao início" secondary onPress={() => router.navigate('/')} />}
    </View> : undefined}
    renderItem={({ item: list }) => <Pressable accessibilityRole="button"
      accessibilityLabel={`Abrir compra ${list.name}, ${displayDate(list.purchase_date!)}, ${formatMoney(list.amount)}`}
      onPress={() => router.push({ pathname: '/purchase/[id]', params: { id: list.id } })}
      style={({ pressed }) => ({ padding: Spacing.four, backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
        borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: Spacing.two })}>
      <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.two }}>
        <View style={{ flexGrow: 1, flexBasis: 130, maxWidth: '100%', gap: Spacing.one }}>
          <Text style={{ ...Typography.body, fontWeight: '700', color: colors.textPrimary }}>{list.name}</Text>
          <Text style={{ ...Typography.label, color: colors.textSecondary }}>{displayDate(list.purchase_date!)}</Text>
        </View>
        <Text style={{ ...Typography.body, fontVariant: ['tabular-nums'], fontWeight: '700', color: colors.textPrimary,
          textAlign: 'right', marginLeft: 'auto', maxWidth: '100%' }}>{formatMoney(list.amount)}</Text>
      </View>
      <ShoppingIcon name="chevron_right" color={colors.textSecondary} />
    </Pressable>} />;
}

import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { ActionButton, Body, ErrorMessage, Heading, LoadingScreen, Section } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, localDate } from '@/features/shopping/calculations';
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
    const amounts = lists.map((list) => totals.get(list.id) ?? 0);
    return { month, lists, amounts };
  }, [db, month]);
  const { data, error, refresh } = useShoppingData(load);
  const currentData = data?.month === month ? data : null;
  const monthText = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1)
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const monthLabel = monthText[0].toLocaleUpperCase('pt-BR') + monthText.slice(1);

  if (!data && !error) return <LoadingScreen />;
  return <FlatList data={error ? [] : currentData?.lists ?? []} keyExtractor={(list) => list.id}
    contentInsetAdjustmentBehavior="automatic" style={{ flex: 1, backgroundColor: colors.canvas }}
    contentContainerStyle={{ padding: Spacing.five, paddingBottom: Spacing.eight, flexGrow: 1 }}
    ListHeaderComponentStyle={{ marginBottom: Spacing.four }}
    ListHeaderComponent={<View style={{ gap: Spacing.four }}>
      <Heading>Compras finalizadas</Heading>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.two }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Mês anterior" onPress={() => setMonth(shiftMonth(month, -1))}
          style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}>
          <Text style={{ ...Typography.body, color: colors.actionPrimary }}>Anterior</Text>
        </Pressable>
        <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary, flexShrink: 1,
          textAlign: 'center' }}>{monthLabel}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês" onPress={() => setMonth(shiftMonth(month, 1))}
          style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}>
          <Text style={{ ...Typography.body, color: colors.actionPrimary }}>Próximo</Text>
        </Pressable>
      </View>
      {error ? <ErrorMessage message={error} onRetry={() => void refresh()} /> : currentData && <Section>
        <Body muted>Total de compras neste mês</Body>
        <Text selectable style={{ fontSize: 32, fontWeight: '700', color: colors.textPrimary,
          fontVariant: ['tabular-nums'] }}>
          {formatMoney(currentData.amounts.reduce((sum, amount) => sum + amount, 0))}
        </Text>
      </Section>}
    </View>}
    ListEmptyComponent={!error ? <View style={{ marginTop: Spacing.four, gap: Spacing.four }}>
      <Body muted>{currentData ? 'Nenhuma compra finalizada neste mês. Sua primeira compra aparecerá aqui.' :
        'Buscando compras…'}</Body>
      {currentData && <ActionButton label="Voltar ao início" secondary onPress={() => router.navigate('/')} />}
    </View> : undefined}
    renderItem={({ item: list, index }) => <Pressable accessibilityRole="button"
      accessibilityLabel={`Abrir compra ${list.name}`}
      onPress={() => router.push({ pathname: '/purchase/[id]', params: { id: list.id } })}
      style={{ minHeight: 64, padding: Spacing.four, backgroundColor: colors.surface,
        borderBottomWidth: 1, borderColor: colors.borderSubtle, justifyContent: 'center', gap: Spacing.one }}>
      <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{list.name}</Text>
      <Text style={{ ...Typography.label, color: colors.textSecondary }}>
        {list.purchase_date} · {formatMoney(currentData?.amounts[index] ?? 0)}
      </Text>
    </Pressable>} />;
}

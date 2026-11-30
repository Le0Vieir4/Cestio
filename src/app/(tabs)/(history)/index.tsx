import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ActionButton, Body, Divider, ErrorMessage, Heading, LoadingScreen, Screen, Section } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, localDate, summarize } from '@/features/shopping/calculations';
import { getHistory, getItems } from '@/features/shopping/repository';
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
    const lists = await getHistory(db, month);
    const amounts = await Promise.all(lists.map(async (list) => summarize(await getItems(db, list.id)).cartCents));
    return { month, lists, amounts };
  }, [db, month]);
  const { data, error, refresh } = useShoppingData(load);
  const currentData = data?.month === month ? data : null;
  const monthText = new Date(Number(month.slice(0, 4)), Number(month.slice(5)) - 1, 1)
    .toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const monthLabel = monthText[0].toLocaleUpperCase('pt-BR') + monthText.slice(1);

  if (!currentData && !error) return <LoadingScreen />;
  return <Screen>
    <Heading>Compras finalizadas</Heading>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Mês anterior" onPress={() => setMonth(shiftMonth(month, -1))}
        style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}>
        <Text style={{ ...Typography.body, color: colors.actionPrimary }}>Anterior</Text>
      </Pressable>
      <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{monthLabel}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="Próximo mês" onPress={() => setMonth(shiftMonth(month, 1))}
        style={{ minWidth: 48, minHeight: 48, justifyContent: 'center' }}>
        <Text style={{ ...Typography.body, color: colors.actionPrimary }}>Próximo</Text>
      </Pressable>
    </View>
    {error ? <ErrorMessage message={error} onRetry={() => void refresh()} /> : <>
      <Section>
        <Body muted>Total de compras neste mês</Body>
        <Text selectable style={{ fontSize: 32, fontWeight: '700', color: colors.textPrimary,
          fontVariant: ['tabular-nums'] }}>{formatMoney(currentData?.amounts.reduce((sum, amount) => sum + amount, 0) ?? 0)}</Text>
      </Section>
      {currentData?.lists.length ? <Section>
        {currentData.lists.map((list, index) => <View key={list.id} style={{ gap: Spacing.three }}>
          {index > 0 && <Divider />}
          <Pressable accessibilityRole="button" accessibilityLabel={`Abrir compra ${list.name}`}
            onPress={() => router.push({ pathname: '/purchase/[id]', params: { id: list.id } })}
            style={{ minHeight: 64, justifyContent: 'center', gap: Spacing.one }}>
            <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{list.name}</Text>
            <Text style={{ ...Typography.label, color: colors.textSecondary }}>
              {list.purchase_date} · {formatMoney(currentData.amounts[index])}
            </Text>
          </Pressable>
        </View>)}
      </Section> : <>
        <Body muted>Nenhuma compra finalizada neste mês. Sua primeira compra aparecerá aqui.</Body>
        <ActionButton label="Voltar ao início" secondary onPress={() => router.navigate('/')} />
      </>}
    </>}
  </Screen>;
}

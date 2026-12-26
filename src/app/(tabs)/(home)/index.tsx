import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ActionButton, Body, Divider, ErrorMessage, Heading, LoadingScreen, Screen, Section } from '@/components/shopping-ui';
import { ShoppingProgress } from '@/components/shopping-progress';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, localDate } from '@/features/shopping/calculations';
import { getActiveLists, getMonthlyCartTotals } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const month = localDate().slice(0, 7);
  const load = useCallback(async () => {
    const [lists, monthlyTotals] = await Promise.all([getActiveLists(db), getMonthlyCartTotals(db, month)]);
    const monthlyCents = [...monthlyTotals.values()].reduce((sum, amount) => sum + amount, 0);
    return { lists, monthlyCents };
  }, [db, month]);
  const { data, error, refresh } = useShoppingData(load);

  if (!data && !error) return <LoadingScreen />;
  return (
    <Screen>
      <View style={{ gap: Spacing.two }}>
        <Text style={{ ...Typography.screenHeading, color: colors.textPrimary, fontWeight: '700' }}>cestio</Text>
        <Body muted>Suas compras, no seu ritmo.</Body>
      </View>
      {error ? <ErrorMessage message={error} onRetry={() => void refresh()} /> : <>
        <View style={{ backgroundColor: colors.financialSurface, borderRadius: 20, padding: Spacing.five, gap: Spacing.two }}>
          <Text style={{ ...Typography.label, color: colors.financialSecondary }}>Compras finalizadas neste mês</Text>
          <Text selectable style={{ fontSize: 32, lineHeight: 40, fontWeight: '700',
            fontVariant: ['tabular-nums'], color: colors.onFinancialSurface }}>
            {formatMoney(data?.monthlyCents ?? 0)}
          </Text>
        </View>
        <ActionButton label="Nova lista" testID="new-list" onPress={() => router.push('/new-list')} />
        <Heading>Listas em andamento</Heading>
        {data?.lists.length ? <Section>
          {data.lists.map((list, index) => <View key={list.id} style={{ gap: Spacing.three }}>
            {index > 0 && <Divider />}
            <Pressable accessibilityRole="button" accessibilityLabel={`Abrir ${list.name}. ${list.status === 'draft' ? 'Rascunho' : 'Em andamento'}. ${list.checked_count} de ${list.item_count} itens marcados.`}
              onPress={() => router.push({ pathname: '/list/[id]', params: { id: list.id } })}
              style={({ pressed }) => ({ minHeight: 64, justifyContent: 'center', gap: Spacing.two, opacity: pressed ? 0.7 : 1 })}>
              <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{list.name}</Text>
              <Text style={{ ...Typography.label, color: colors.textSecondary }}>
                {list.checked_count} de {list.item_count} itens marcados · {list.status === 'draft' ? 'Rascunho' : 'Em andamento'}
              </Text>
              <ShoppingProgress checked={list.checked_count ?? 0} total={list.item_count ?? 0} />
            </Pressable>
          </View>)}
        </Section> : <Body muted>Nenhuma lista por enquanto. Crie uma para começar sua próxima compra.</Body>}
      </>}
    </Screen>
  );
}

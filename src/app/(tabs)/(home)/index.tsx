import { Stack, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { FlatList, Pressable, Text, useWindowDimensions, View } from 'react-native';

import { Basket } from '@/components/onboarding';
import { ShoppingIcon } from '@/components/shopping-icon';
import { ShoppingProgress } from '@/components/shopping-progress';
import { ActionButton, ErrorMessage, Heading, LoadingScreen, Screen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, localDate } from '@/features/shopping/calculations';
import { getActiveLists, getMonthlyCartTotals, type ActiveList } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

function ListRow({ list }: { list: ActiveList }) {
  const router = useRouter();
  const colors = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const roomy = width / fontScale >= 420;
  const draft = list.status === 'draft';
  const count = list.item_count;
  const progress = `${list.checked_count} de ${count} ${count === 1 ? 'item marcado' : 'itens marcados'}`;
  const status = draft ? `Rascunho · ${count} ${count === 1 ? 'item' : 'itens'}` : count ? progress : 'Lista vazia';
  const amount = draft
    ? list.estimated_count ? formatMoney(list.planned_cents) : ''
    : formatMoney(list.cart_cents);
  const caption = !draft ? 'No carrinho' : !count ? '' : !amount ? 'Sem estimativa' :
    list.estimated_count < count ? 'Estimativa parcial' : 'Planejado';

  return <Pressable accessibilityRole="button" accessibilityLabel={`Abrir ${list.name}. ${status}. ${caption} ${amount}`}
    onPress={() => router.push({ pathname: '/list/[id]', params: { id: list.id } })}
    style={({ pressed }) => ({ gap: Spacing.three, padding: Spacing.four,
      backgroundColor: pressed ? colors.surfaceSubtle : colors.surface, borderRadius: 16 })}>
    <View style={{ flexDirection: 'row', gap: Spacing.three, alignItems: 'center' }}>
      {roomy && <View style={{ padding: Spacing.two, borderRadius: 12, backgroundColor: colors.surfaceSubtle }}>
        <ShoppingIcon name={draft ? 'format_list_bulleted' : 'shopping_cart'} color={colors.actionPrimary} />
      </View>}
      <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', gap: Spacing.two }}>
        <View style={{ flexGrow: 1, flexBasis: 130, maxWidth: '100%', gap: Spacing.one }}>
          <Text style={{ ...Typography.body, fontWeight: '700', color: colors.textPrimary }}>{list.name}</Text>
          <Text style={{ ...Typography.label, color: colors.textSecondary }}>{status}</Text>
        </View>
        {!!caption && <View style={{ marginLeft: 'auto', maxWidth: '100%', gap: Spacing.one }}>
          {!!amount && <Text style={{ ...Typography.body, fontWeight: '700', fontVariant: ['tabular-nums'],
            textAlign: 'right', color: colors.textPrimary }}>{amount}</Text>}
          <Text style={{ ...Typography.label, textAlign: 'right', color: colors.textSecondary }}>{caption}</Text>
        </View>}
      </View>
      <ShoppingIcon name="chevron_right" color={colors.textSecondary} size={18} />
    </View>
    {!draft && <ShoppingProgress checked={list.checked_count} total={count} />}
  </Pressable>;
}

export default function HomeScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const load = useCallback(async () => {
    const date = new Date();
    const [lists, monthlyTotals] = await Promise.all([
      getActiveLists(db), getMonthlyCartTotals(db, localDate(date).slice(0, 7)),
    ]);
    const month = date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    const monthlyCents = [...monthlyTotals.values()].reduce((sum, amount) => sum + amount, 0);
    return { lists, monthlyCents, count: monthlyTotals.size, month };
  }, [db]);
  const { data, error, refresh } = useShoppingData(load);
  if (error) return <Screen><ErrorMessage message={error} onRetry={() => void refresh()} /></Screen>;
  if (!data) return <LoadingScreen />;
  const create = <ActionButton icon="add" label="Nova lista" testID="new-list" onPress={() => router.push('/new-list')} />;

  return <>
    <Stack.Screen options={{ title: 'cestio', headerTitleStyle: {
      fontSize: Typography.screenHeading.fontSize, fontWeight: '700', color: colors.actionPrimary,
    } }} />
    <FlatList data={data.lists} keyExtractor={list => list.id} renderItem={({ item }) => <ListRow list={item} />}
      style={{ flex: 1, backgroundColor: colors.canvas }} contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingHorizontal: Spacing.five, paddingTop: Spacing.two,
        paddingBottom: Spacing.eight, gap: Spacing.three, flexGrow: 1 }}
      ListHeaderComponent={<View style={{ gap: Spacing.five }}>
        <View style={{ backgroundColor: colors.financialSurface, padding: Spacing.five, borderRadius: 20, gap: Spacing.three }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <ShoppingIcon name="calendar_month" color={colors.financialSecondary} size={20} />
            <Text style={{ ...Typography.label, color: colors.financialSecondary, flexShrink: 1 }}>
              {data.month[0].toLocaleUpperCase('pt-BR') + data.month.slice(1)}
            </Text>
          </View>
          <View style={{ gap: Spacing.one }}>
            <Text style={{ ...Typography.body, color: colors.onFinancialSurface }}>Total gasto no mês</Text>
            <Text selectable style={{ ...Typography.amount, fontVariant: ['tabular-nums'], color: colors.onFinancialSurface }}>
              {formatMoney(data.monthlyCents)}
            </Text>
          </View>
          <Text style={{ ...Typography.label, color: colors.onFinancialSurface }}>
            {data.count === 0 ? 'Nenhuma compra finalizada' : `${data.count} ${data.count === 1 ? 'compra finalizada' : 'compras finalizadas'}`}
          </Text>
        </View>
        {!!data.lists.length && <View style={{ flexDirection: 'row', alignItems: 'center',
          flexWrap: 'wrap', justifyContent: 'space-between', gap: Spacing.two }}>
          <Heading>Suas listas</Heading>
          {create}
        </View>}
      </View>}
      ListEmptyComponent={<View style={{ gap: Spacing.three, paddingTop: Spacing.six }}>
        <Basket />
        <Text accessibilityRole="header" style={{ ...Typography.sectionHeading, color: colors.textPrimary, textAlign: 'center' }}>
          Vamos às compras?
        </Text>
        <Text style={{ ...Typography.body, textAlign: 'center', color: colors.textSecondary, marginBottom: Spacing.two }}>
          Crie uma lista e marque os produtos à medida que entram no carrinho.
        </Text>
        {create}
      </View>} />
  </>;
}

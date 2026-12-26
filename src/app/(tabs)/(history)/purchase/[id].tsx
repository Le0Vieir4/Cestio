import { Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Text, View } from 'react-native';

import { DuplicateList } from '@/components/duplicate-list';
import { Body, Divider, ErrorMessage, Heading, LoadingScreen, Screen, Section } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, formatQuantity, subtotalCents, summarize } from '@/features/shopping/calculations';
import { productLabel } from '@/features/shopping/products';
import { getItems, getList } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

export default function PurchaseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const colors = useTheme();
  const load = useCallback(async () => ({ list: await getList(db, id), items: await getItems(db, id) }), [db, id]);
  const { data, error, refresh } = useShoppingData(load);

  if (!data && !error) return <LoadingScreen />;
  if (!data) return <View style={{ padding: Spacing.five }}><ErrorMessage message={error} onRetry={() => void refresh()} /></View>;
  const totals = summarize(data.items);
  return <Screen>
    <Stack.Screen options={{ title: 'Compra finalizada' }} />
    <Heading>{data.list.name}</Heading>
    <Body muted>Compra de {data.list.purchase_date} · Somente leitura</Body>
    <Section>
      <Body muted>Total pago</Body>
      <Text selectable style={{ fontSize: 32, fontWeight: '700', color: colors.textPrimary,
        fontVariant: ['tabular-nums'] }}>{formatMoney(totals.cartCents)}</Text>
      <Body>Planejado: {formatMoney(totals.plannedCents)}{totals.missingPrices ? ' (parcial)' : ''}</Body>
      <Body>Diferença: {formatMoney(totals.cartCents - totals.plannedCents)}{totals.missingPrices ? ' (parcial)' : ''}</Body>
      <Body muted>{`${totals.checkedCount} ${totals.checkedCount === 1 ? 'marcado' : 'marcados'} · ${
        totals.totalCount - totals.checkedCount} ${totals.totalCount - totals.checkedCount === 1 ? 'pendente' : 'pendentes'}`}</Body>
    </Section>
    <Heading>Itens da compra</Heading>
    <Section>
      {data.items.map((item, index) => <View key={item.id} style={{ gap: Spacing.two }}>
        {index > 0 && <Divider />}
        <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{productLabel(item)}</Text>
        <Body muted>{`Planejado: ${formatQuantity(item.planned_quantity_milli, item.snapshot_purchase_unit)} · ${
          item.estimated_unit_price_cents === null ? 'preço não informado' :
            `${formatMoney(item.estimated_unit_price_cents)}/${item.snapshot_purchase_unit}`}`}</Body>
        {item.is_purchased ? <Body>{`Comprado: ${formatQuantity(item.purchased_quantity_milli!, item.snapshot_purchase_unit)} · ${
          formatMoney(item.actual_unit_price_cents!)} por ${item.snapshot_purchase_unit} · ${
          formatMoney(subtotalCents(item.purchased_quantity_milli!, item.actual_unit_price_cents!))}`}</Body> :
          <Body muted>Pendente · Não incluído no total pago</Body>}
      </View>)}
    </Section>
    <DuplicateList history id={id} items={data.items} />
  </Screen>;
}

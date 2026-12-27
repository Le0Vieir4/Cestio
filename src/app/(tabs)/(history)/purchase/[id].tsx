import { Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Text, View, SectionList } from 'react-native';

import { DuplicateList } from '@/components/duplicate-list';
import { PurchaseSummary } from '@/components/shopping-details';
import { Body, ErrorMessage, Heading, LoadingScreen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { displayDate, formatMoney, formatQuantity, subtotalCents, summarize } from '@/features/shopping/calculations';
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
  const sections = [
    { title: 'Comprados', data: data.items.filter(item => item.is_purchased) },
    { title: 'Pendentes', data: data.items.filter(item => !item.is_purchased) },
  ].filter(section => section.data.length);
  return <>
    <Stack.Screen options={{ title: 'Compra finalizada' }} />
    <SectionList sections={sections} keyExtractor={item => item.id} stickySectionHeadersEnabled={false}
      contentInsetAdjustmentBehavior="automatic" style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{ padding: Spacing.five, paddingBottom: Spacing.eight }}
      ListHeaderComponent={<View style={{ gap: Spacing.four }}>
        <PurchaseSummary title={data.list.name} totals={totals} finalized />
        <Body muted>Compra de {displayDate(data.list.purchase_date!)} · Somente leitura</Body>
      </View>}
      renderSectionHeader={({ section }) => <View style={{ paddingVertical: Spacing.four }}><Heading>{section.title}</Heading></View>}
      renderItem={({ item }) => <View style={{ gap: Spacing.two, padding: Spacing.four,
        backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.borderSubtle }}>
        <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{productLabel(item)}</Text>
        <Body muted>{`Planejado: ${formatQuantity(item.planned_quantity_milli, item.snapshot_purchase_unit)} · ${
          item.estimated_unit_price_cents === null ? 'preço não informado' :
            `${formatMoney(item.estimated_unit_price_cents)}/${item.snapshot_purchase_unit}`}`}</Body>
        {item.is_purchased ? <Body>{`Comprado: ${formatQuantity(item.purchased_quantity_milli!, item.snapshot_purchase_unit)} · ${
          formatMoney(item.actual_unit_price_cents!)} por ${item.snapshot_purchase_unit} · ${
          formatMoney(subtotalCents(item.purchased_quantity_milli!, item.actual_unit_price_cents!))}`}</Body> :
          <Body muted>Pendente · Não incluído no total pago</Body>}
      </View>}
      ListFooterComponent={<View style={{ paddingTop: Spacing.five }}>
        <DuplicateList history id={id} items={data.items} />
      </View>} />
  </>;
}

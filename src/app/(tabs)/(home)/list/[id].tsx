import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';

import { ActionButton, Body, Choices, ErrorMessage, LoadingScreen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, formatQuantity, subtotalCents, summarize } from '@/features/shopping/calculations';
import { deleteList, duplicateList, getItems, getList, MissingPriceError, toggleItem,
  type ShoppingItem } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { ShoppingProgress } from '@/components/shopping-progress';
import { useTheme } from '@/hooks/use-theme';

type Filter = 'all' | 'pending' | 'checked';

export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const [filter, setFilter] = useState<Filter>('all');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => ({ list: await getList(db, id), items: await getItems(db, id) }), [db, id]);
  const { data, error, refresh } = useShoppingData(load);

  async function check(item: ShoppingItem) {
    if (busy) return;
    setBusy(true);
    setActionError('');
    try { await toggleItem(db, item.id); await refresh(); }
    catch (cause) {
      if (cause instanceof MissingPriceError) {
        router.push({ pathname: '/item/[id]', params: { id: item.id } });
      } else setActionError(cause instanceof Error ? cause.message : 'Não foi possível atualizar o item.');
    } finally { setBusy(false); }
  }

  function remove() {
    Alert.alert('Excluir lista?', 'Os itens desta lista serão removidos. Seus produtos continuarão no catálogo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: () => {
        void deleteList(db, id).then(() => router.replace('/')).catch((cause) => setActionError(cause.message));
      } },
    ]);
  }

  async function duplicate() {
    setBusy(true);
    try {
      const created = await duplicateList(db, id);
      router.push({ pathname: '/list/[id]', params: { id: created } });
    } catch (cause) { setActionError(cause instanceof Error ? cause.message : 'Não foi possível duplicar.'); }
    finally { setBusy(false); }
  }

  if (!data && !error) return <LoadingScreen />;
  if (!data) return <View style={{ flex: 1, padding: Spacing.five, backgroundColor: colors.canvas }}>
    <ErrorMessage message={error} onRetry={() => void refresh()} /></View>;
  const { list, items } = data;
  const totals = summarize(items);
  const visible = items.filter((item) => filter === 'all' || (filter === 'checked' ? item.is_purchased : !item.is_purchased));

  return <View style={{ flex: 1, backgroundColor: colors.canvas }}>
    <Stack.Screen options={{ title: list.name }} />
    <View style={{ paddingHorizontal: Spacing.five, paddingVertical: Spacing.two,
      backgroundColor: colors.financialSurface, gap: Spacing.one }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', columnGap: Spacing.four }}>
        <Text style={{ ...Typography.label, color: colors.onFinancialSurface }}>No carrinho</Text>
        <Text selectable accessibilityLabel={`No carrinho ${formatMoney(totals.cartCents)}`}
          accessibilityLiveRegion="polite" style={{ ...Typography.screenHeading,
            color: colors.onFinancialSurface, fontVariant: ['tabular-nums'] }}>
          {formatMoney(totals.cartCents)}
        </Text>
      </View>
      <Text style={{ ...Typography.label, color: colors.financialSecondary }}>
        {totals.checkedCount} de {totals.totalCount} {totals.totalCount === 1 ? 'item marcado' : 'itens marcados'}
      </Text>
      <ShoppingProgress checked={totals.checkedCount} total={totals.totalCount} onGreen />
    </View>
    <FlatList data={visible} keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled"
      style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: Spacing.eight }}
      ListHeaderComponent={<View style={{ gap: Spacing.four, padding: Spacing.five,
        backgroundColor: colors.canvas }}>
        <View style={{ gap: Spacing.one }}>
          <Body>Planejado: {formatMoney(totals.plannedCents)}{totals.missingPrices ? ' (parcial)' : ''}</Body>
          <Body>Restante estimado: {formatMoney(totals.remainingCents)}{totals.missingRemainingPrices ? ' (parcial)' : ''}</Body>
          <Body>Projeção final: {formatMoney(totals.projectedCents)}{totals.missingRemainingPrices ? ' (parcial)' : ''}</Body>
          {totals.missingPrices > 0 && <Text style={{ ...Typography.label, color: colors.warning }}>
            {totals.missingPrices} {totals.missingPrices === 1 ? 'item sem preço estimado' : 'itens sem preço estimado'}
          </Text>}
        </View>
        <Choices label="Filtrar itens" testIDPrefix="items-filter" value={filter} onChange={setFilter}
          options={[{ value: 'all', label: 'Todos' }, { value: 'pending', label: 'Pendentes' },
            { value: 'checked', label: 'Marcados' }]} />
        {actionError ? <ErrorMessage message={actionError} /> : null}
      </View>}
      ListEmptyComponent={<View style={{ padding: Spacing.five }}>
        <Body muted>{items.length ? 'Nenhum item neste filtro.' : 'Sua lista está vazia. Adicione o primeiro produto.'}</Body>
      </View>}
      renderItem={({ item }) => {
        const checked = !!item.is_purchased;
        const quantity = checked ? item.purchased_quantity_milli : item.planned_quantity_milli;
        const price = checked ? item.actual_unit_price_cents : item.estimated_unit_price_cents;
        return <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.five,
          backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.borderSubtle }}>
          <Pressable testID={`check-${item.id}`} accessibilityRole="checkbox" accessibilityState={{ checked, disabled: busy }}
            accessibilityLabel={`${checked ? 'Desmarcar' : 'Marcar'} ${item.snapshot_name}`}
            disabled={busy} onPress={() => void check(item)}
            style={{ width: 52, minHeight: 64, justifyContent: 'center' }}>
            <View style={{ width: 26, height: 26, borderRadius: 7, borderWidth: 2,
              borderColor: checked ? colors.actionPrimary : colors.borderStrong,
              backgroundColor: checked ? colors.actionPrimary : colors.surface,
              alignItems: 'center', justifyContent: 'center' }}>
              {checked && <View style={{ width: 12, height: 12, backgroundColor: colors.onActionPrimary,
                borderRadius: 3 }} />}
            </View>
          </Pressable>
          <Pressable testID={`edit-${item.id}`} accessibilityRole="button" accessibilityLabel={`Editar ${item.snapshot_name}`}
            onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
            style={{ flex: 1, minHeight: 72, justifyContent: 'center', paddingVertical: Spacing.two,
              gap: Spacing.one }}>
            <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{item.snapshot_name}</Text>
            <Text style={{ ...Typography.label, color: colors.textSecondary }}>
              {formatQuantity(quantity ?? item.planned_quantity_milli, item.snapshot_purchase_unit)}
              {' · '}{price === null ? 'Preço não informado' : formatMoney(price) + '/' + item.snapshot_purchase_unit}
            </Text>
            {checked && !item.is_actual_price_confirmed && <Text style={{ ...Typography.label, color: colors.warning }}>
              Revisar preço copiado
            </Text>}
          </Pressable>
          <Text selectable style={{ ...Typography.label, fontWeight: '700', color: colors.textPrimary,
            fontVariant: ['tabular-nums'], paddingLeft: Spacing.two }}>
            {price === null ? '—' : formatMoney(subtotalCents(quantity ?? item.planned_quantity_milli, price))}
          </Text>
        </View>;
      }} />
    <View style={{ padding: Spacing.three, gap: Spacing.two, backgroundColor: colors.surface,
      borderTopWidth: 1, borderColor: colors.borderSubtle }}>
      <ActionButton label="Adicionar produto" testID="add-product" onPress={() => router.push({ pathname: '/add-item', params: { listId: id } })} />
      <ActionButton label="Finalizar compra" testID="review-purchase" secondary disabled={totals.checkedCount === 0}
        onPress={() => router.push({ pathname: '/review', params: { listId: id } })} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/new-list', params: { id } })}
          style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.two }}>
          <Text style={{ color: colors.actionPrimary }}>Editar lista</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => void duplicate()}
          style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.two }}>
          <Text style={{ color: colors.actionPrimary }}>Duplicar</Text>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={remove}
          style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.two }}>
          <Text style={{ color: colors.error }}>Excluir</Text>
        </Pressable>
      </View>
    </View>
  </View>;
}

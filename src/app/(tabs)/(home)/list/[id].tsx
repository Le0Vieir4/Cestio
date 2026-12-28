import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, BackHandler, FlatList, Pressable, Text, useWindowDimensions, View } from 'react-native';

import { DuplicateList } from '@/components/duplicate-list';
import { CartSummary, Estimates, ItemFilters, type Filter } from '@/components/list-summary';
import { ShoppingIcon } from '@/components/shopping-icon';
import { ActionButton, Body, ErrorMessage, LoadingScreen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, formatQuantity, subtotalCents, summarize } from '@/features/shopping/calculations';
import { productLabel } from '@/features/shopping/products';
import { deleteList, getItems, getList, MissingPriceError, toggleItem,
  type ShoppingItem } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

export default function ListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const { width, fontScale } = useWindowDimensions();
  const narrow = width / fontScale < 380;
  const [showActions, setShowActions] = useState(false);
  useFocusEffect(useCallback(() => {
    if (!showActions) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setShowActions(false);
      return true;
    });
    return () => back.remove();
  }, [showActions]));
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

  if (!data && !error) return <LoadingScreen />;
  if (!data) return <View style={{ flex: 1, padding: Spacing.five, backgroundColor: colors.canvas }}>
    <ErrorMessage message={error} onRetry={() => void refresh()} /></View>;
  const { list, items } = data;
  const totals = summarize(items);
  const visible = items.filter((item) => filter === 'all' || (filter === 'checked' ? item.is_purchased : !item.is_purchased));

  return <View style={{ flex: 1, backgroundColor: colors.canvas }}>
    <Stack.Screen options={{ title: list.name, headerRight: () =>
      <Pressable accessibilityRole="button" accessibilityLabel="Opções da lista" accessibilityState={{ expanded: showActions }}
        onPress={() => setShowActions(value => !value)}
        style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
        <ShoppingIcon name={showActions ? 'close' : 'more_horiz'} color={colors.textPrimary} size={26} />
      </Pressable> }} />
    {showActions && <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-around',
      paddingHorizontal: Spacing.two, backgroundColor: colors.surface }}>
       <Pressable accessibilityRole="button" accessibilityLabel="Editar lista" onPress={() => {
        setShowActions(false);
        router.push({ pathname: '/new-list', params: { id } });
      }} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.two }}>
        <Text style={{ ...Typography.label, color: colors.actionPrimary }}>Editar lista</Text>
      </Pressable>
      <DuplicateList id={id} items={items} disabled={busy} />
       <Pressable accessibilityRole="button" accessibilityLabel="Excluir lista" onPress={remove}
        style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.two }}>
        <Text style={{ ...Typography.label, color: colors.error }}>Excluir</Text>
      </Pressable>
    </View>}
    <CartSummary totals={totals} />
    <FlatList data={visible} keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled"
      style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: Spacing.eight }}
      ListHeaderComponent={<View style={{ gap: Spacing.four, padding: Spacing.five,
        backgroundColor: colors.canvas }}>
        {!!items.length && <>
          <Estimates totals={totals} />
          <ItemFilters value={filter} onChange={setFilter} />
        </>}
        {error ? <ErrorMessage message={error} onRetry={() => void refresh()} /> : null}
        {actionError ? <ErrorMessage message={actionError} /> : null}
      </View>}
      ListEmptyComponent={<View style={{ padding: Spacing.five, gap: Spacing.three, alignItems: 'center' }}>
        <ShoppingIcon name={items.length ? 'filter_list' : 'add_shopping_cart'} color={colors.actionPrimary} size={40} />
        <Text style={{ ...Typography.sectionHeading, textAlign: 'center', color: colors.textPrimary }}>
          {items.length ? filter === 'pending' ? 'Tudo no carrinho!' : 'Nenhum item marcado' : 'O que você vai comprar?'}
        </Text>
        <Body muted>{items.length ? 'Selecione Todos para ver a lista completa.' : 'Adicione um produto do catálogo ou cadastre um novo.'}</Body>
      </View>}
      renderItem={({ item }) => {
        const checked = !!item.is_purchased;
        const quantity = checked ? item.purchased_quantity_milli! : item.planned_quantity_milli;
        const price = checked ? item.actual_unit_price_cents : item.estimated_unit_price_cents;
        const subtotal = price === null ? '—' : formatMoney(subtotalCents(quantity, price));
        const details = formatQuantity(quantity, item.snapshot_purchase_unit) +
          (price === null ? ' · Preço não informado' : ` × ${formatMoney(price)}`);
        const review = checked && !item.is_actual_price_confirmed;
        const label = productLabel(item);
        return <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: Spacing.five,
          backgroundColor: colors.surface, borderBottomWidth: 1, borderColor: colors.borderSubtle }}>
          <Pressable testID={`check-${item.id}`} accessibilityRole="checkbox" accessibilityState={{ checked, disabled: busy }}
            accessibilityLabel={`${checked ? 'Desmarcar' : 'Marcar'} ${label}`}
            disabled={busy} onPress={() => void check(item)}
            style={{ width: 52, minHeight: 64, justifyContent: 'center' }}>
            <View style={{ width: 26, height: 26, borderRadius: 7, borderWidth: 2,
              borderColor: checked ? colors.actionPrimary : colors.borderStrong,
              backgroundColor: checked ? colors.actionPrimary : colors.surface,
              alignItems: 'center', justifyContent: 'center' }}>
              {checked && <ShoppingIcon name="check" color={colors.onActionPrimary} size={20} />}
            </View>
          </Pressable>
          <Pressable testID={`edit-${item.id}`} accessibilityRole="button"
            accessibilityLabel={`Editar ${label}. ${details}. ${price === null ? '' : `Subtotal ${subtotal}.`}${review ? ' Revisar preço copiado.' : ''}`}
            onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
            style={({ pressed }) => ({ flex: 1, minHeight: 72, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
              paddingVertical: Spacing.three, columnGap: Spacing.two, rowGap: Spacing.one, opacity: pressed ? 0.65 : 1 })}>
            <View style={{ flexGrow: 1, flexBasis: 140, maxWidth: '100%', gap: Spacing.one }}>
              <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{label}</Text>
              <Text style={{ ...Typography.label, color: colors.textSecondary }}>{details}</Text>
              {review && <Text style={{ ...Typography.label, color: colors.warning }}>Revisar preço copiado</Text>}
            </View>
            <Text style={{ ...Typography.body, fontWeight: '700', color: colors.textPrimary,
              fontVariant: ['tabular-nums'], marginLeft: 'auto', textAlign: 'right', maxWidth: '100%' }}>{subtotal}</Text>
          </Pressable>
        </View>;
      }} />
    <View style={{ flexDirection: narrow ? 'column' : 'row', padding: Spacing.three, gap: Spacing.two, backgroundColor: colors.surface,
      borderTopWidth: 1, borderColor: colors.borderSubtle }}>
      <View style={{ flex: narrow ? undefined : 1 }}>
        <ActionButton icon={width / fontScale >= 420 || narrow ? 'add' : undefined} label="Adicionar produto" testID="add-product" secondary={!!items.length && totals.checkedCount === items.length}
          onPress={() => router.push({ pathname: '/add-item', params: { listId: id } })} />
      </View>
      {!!items.length && <View style={{ flex: narrow ? undefined : 1 }}>
        <ActionButton label="Finalizar compra" testID="review-purchase" secondary={totals.checkedCount !== items.length}
          disabled={busy || totals.checkedCount === 0} onPress={() => router.push({ pathname: '/review', params: { listId: id } })} />
      </View>}
    </View>
  </View>;
}

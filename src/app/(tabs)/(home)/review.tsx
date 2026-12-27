import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, FlatList, View } from 'react-native';

import { ActionRow, PurchaseSummary } from '@/components/shopping-details';
import { ActionButton, Body, ErrorMessage, Field, Heading, LoadingScreen } from '@/components/shopping-ui';
import { Spacing } from '@/constants/theme';
import { displayDate, formatMoney, formatQuantity, localDate, purchaseDateInput, summarize } from '@/features/shopping/calculations';
import { productLabel } from '@/features/shopping/products';
import { confirmPrices, finalizeList, getItems, getList } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

export default function ReviewScreen() {
  const { listId } = useLocalSearchParams<{ listId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const [date, setDate] = useState(() => displayDate(localDate()));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => ({ list: await getList(db, listId), items: await getItems(db, listId) }), [db, listId]);
  const { data, error: loadError, refresh } = useShoppingData(load);

  async function confirm() {
    setBusy(true);
    setError('');
    try { await confirmPrices(db, listId); await refresh(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível confirmar os preços.'); }
    finally { setBusy(false); }
  }

  async function finish() {
    setBusy(true);
    setError('');
    try {
      await finalizeList(db, listId, purchaseDateInput(date));
      router.replace({ pathname: '/purchase/[id]', params: { id: listId } });
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível finalizar a compra.'); }
    finally { setBusy(false); }
  }

  if (!data && !loadError) return <LoadingScreen />;
  if (!data || loadError) return <View style={{ padding: Spacing.five }}><ErrorMessage message={loadError} onRetry={() => void refresh()} /></View>;
  const totals = summarize(data.items);
  const pending = totals.totalCount - totals.checkedCount;
  const copied = data.items.filter((item) => item.is_purchased && !item.is_actual_price_confirmed);
  const unreviewed = copied.length;

  return <>
    <Stack.Screen options={{ title: 'Revisar compra' }} />
    <FlatList data={copied} keyExtractor={item => item.id} keyboardShouldPersistTaps="handled"
      contentInsetAdjustmentBehavior="automatic" style={{ flex: 1, backgroundColor: colors.canvas }}
      contentContainerStyle={{ paddingHorizontal: Spacing.five, paddingTop: Spacing.two, paddingBottom: Spacing.eight }}
      ListHeaderComponent={<View style={{ gap: Spacing.four }}>
        <PurchaseSummary title={data.list.name} totals={totals} />
        {pending > 0 && <Body muted>Os itens pendentes ficam no histórico sem entrar no total pago.</Body>}
        {unreviewed > 0 && <>
          <Heading>Preços a revisar</Heading>
          <Body muted>Estes preços vieram do planejamento. Toque em um produto para corrigir o valor.</Body>
        </>}
      </View>}
      renderItem={({ item }) => <View style={{ borderBottomWidth: 1, borderColor: colors.borderSubtle, paddingVertical: Spacing.two }}>
        <ActionRow icon="edit" label={productLabel(item)} disabled={busy}
          hint={`${formatQuantity(item.purchased_quantity_milli!, item.snapshot_purchase_unit)} × ${formatMoney(item.actual_unit_price_cents!)}`}
          onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })} />
      </View>}
      ListFooterComponent={<View style={{ gap: Spacing.four, marginTop: Spacing.four }}>
        {unreviewed > 0 && <ActionButton icon="done_all" label={`Confirmar ${unreviewed} ${unreviewed === 1 ? 'preço copiado' : 'preços copiados'}`}
          testID="confirm-copied-prices" onPress={() => void confirm()} busy={busy} />}
        <Field label="Data da compra (DD/MM/AAAA)" value={date} onChangeText={setDate}
          placeholder="31/12/2026" testID="purchase-date" />
        {!!error && <ErrorMessage message={error} />}
        <ActionButton icon="check" label="Finalizar compra" testID="complete-purchase" disabled={unreviewed > 0 || totals.checkedCount === 0}
          busy={busy} onPress={() => {
            if (pending > 0) Alert.alert('Finalizar com itens pendentes?',
              `${pending} ${pending === 1 ? 'item ficará pendente e não entrará' : 'itens ficarão pendentes e não entrarão'} no valor gasto.`, [
                { text: 'Voltar', style: 'cancel' }, { text: 'Finalizar', onPress: () => void finish() },
              ]);
            else void finish();
          }} />
      </View>} />
  </>;
}

import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';

import { ActionButton, Body, ErrorMessage, Field, Heading, LoadingScreen, Screen, Section } from '@/components/shopping-ui';
import { Spacing } from '@/constants/theme';
import { formatMoney, localDate, summarize } from '@/features/shopping/calculations';
import { confirmPrices, finalizeList, getItems, getList } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';

export default function ReviewScreen() {
  const { listId } = useLocalSearchParams<{ listId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [date, setDate] = useState(localDate());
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
      await finalizeList(db, listId, date);
      router.replace({ pathname: '/purchase/[id]', params: { id: listId } });
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível finalizar a compra.'); }
    finally { setBusy(false); }
  }

  if (!data && !loadError) return <LoadingScreen />;
  if (!data) return <View style={{ padding: Spacing.five }}><ErrorMessage message={loadError} onRetry={() => void refresh()} /></View>;
  const totals = summarize(data.items);
  const pending = totals.totalCount - totals.checkedCount;
  const unreviewed = data.items.filter((item) => item.is_purchased && !item.is_actual_price_confirmed).length;

  return <Screen>
    <Stack.Screen options={{ title: 'Revisar compra' }} />
    <Heading>Antes de finalizar</Heading>
    <Section>
      <Body>No carrinho: {formatMoney(totals.cartCents)}</Body>
      <Body>Planejado: {formatMoney(totals.plannedCents)}{totals.missingPrices ? ' (parcial)' : ''}</Body>
      <Body>Diferença: {formatMoney(totals.cartCents - totals.plannedCents)}{totals.missingPrices ? ' (parcial)' : ''}</Body>
      <Body muted>{`${totals.checkedCount} ${totals.checkedCount === 1 ? 'marcado' : 'marcados'} · ${pending} ${pending === 1 ? 'pendente' : 'pendentes'} · ${unreviewed} ${unreviewed === 1 ? 'preço' : 'preços'} a revisar`}</Body>
      {totals.missingPrices > 0 && <Body muted>{totals.missingPrices} {totals.missingPrices === 1 ? 'item' : 'itens'} sem preço estimado.</Body>}
    </Section>
    {unreviewed > 0 && <>
      <Body>Preços copiados do planejamento precisam de confirmação antes da finalização.</Body>
      <ActionButton label={`Confirmar ${unreviewed} ${unreviewed === 1 ? 'preço copiado' : 'preços copiados'}`}
        testID="confirm-copied-prices"
        secondary onPress={() => void confirm()} busy={busy} />
    </>}
    {pending > 0 && <Body muted>Itens pendentes não entram no valor gasto e permanecem visíveis no histórico.</Body>}
    <Field label="Data da compra (AAAA-MM-DD)" value={date} onChangeText={setDate}
      placeholder="2026-11-30" testID="purchase-date" />
    {error && <ErrorMessage message={error} />}
    <ActionButton label="Finalizar compra" testID="complete-purchase" disabled={unreviewed > 0 || totals.checkedCount === 0}
      busy={busy} onPress={() => {
        if (pending > 0) Alert.alert('Finalizar com itens pendentes?',
          `${pending} ${pending === 1 ? 'item ficará pendente e não entrará' : 'itens ficarão pendentes e não entrarão'} no valor gasto.`, [
            { text: 'Voltar', style: 'cancel' }, { text: 'Finalizar', onPress: () => void finish() },
          ]);
        else void finish();
      }} />
  </Screen>;
}

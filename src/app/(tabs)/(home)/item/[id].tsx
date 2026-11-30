import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';

import { ActionButton, Body, ErrorMessage, Field, Heading, LoadingScreen, Screen, Section } from '@/components/shopping-ui';
import { Spacing } from '@/constants/theme';
import { formatMoney, priceInput, quantityInput } from '@/features/shopping/calculations';
import { deleteItem, getItem, saveItem, type ShoppingItem } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const load = useCallback(() => getItem(db, id), [db, id]);
  const { data: item, error: loadError, refresh } = useShoppingData(load);

  if (!item && !loadError) return <LoadingScreen />;
  if (!item) return <View style={{ padding: Spacing.five }}><ErrorMessage message={loadError} onRetry={() => void refresh()} /></View>;
  return <ItemEditor key={item.id} item={item} />;
}

function ItemEditor({ item }: { item: ShoppingItem }) {
  const db = useSQLiteContext();
  const router = useRouter();
  const id = item.id;
  const [plannedQuantity, setPlannedQuantity] = useState(() => quantityInput(item.planned_quantity_milli));
  const [estimatedPrice, setEstimatedPrice] = useState(() => priceInput(item.estimated_unit_price_cents));
  const [actualQuantity, setActualQuantity] = useState(() =>
    item.purchased_quantity_milli === null ? '' : quantityInput(item.purchased_quantity_milli!));
  const [actualPrice, setActualPrice] = useState(() => priceInput(item.actual_unit_price_cents));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save(check: boolean) {
    setBusy(true);
    setError('');
    try {
      await saveItem(db, id, {
        plannedQuantity, estimatedPrice,
        actualQuantity: check && !actualQuantity.trim() ? plannedQuantity : actualQuantity,
        actualPrice: check && !actualPrice.trim() ? estimatedPrice : actualPrice,
        check, confirmPrice: !!actualPrice.trim(),
      });
      router.back();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar o item.'); }
    finally { setBusy(false); }
  }

  function remove() {
    Alert.alert('Remover item?', 'O produto continuará no catálogo.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Remover', style: 'destructive', onPress: () => {
        void deleteItem(db, id).then(() => router.back()).catch((cause) => setError(cause.message));
      } },
    ]);
  }

  const unit = item.snapshot_purchase_unit;
  return <Screen>
    <Stack.Screen options={{ title: 'Editar item' }} />
    <Heading>{item.snapshot_name}</Heading>
    {item.snapshot_brand && <Body muted>{item.snapshot_brand}</Body>}
    <Section>
      <Heading>Planejado</Heading>
      <Field label={`Quantidade planejada (${unit})`} value={plannedQuantity} onChangeText={setPlannedQuantity}
        keyboardType="decimal-pad" testID="edit-planned-quantity" />
      <Field label={`Preço estimado por ${unit} (R$, opcional)`} value={estimatedPrice}
        onChangeText={setEstimatedPrice} keyboardType="decimal-pad" />
    </Section>
    <Section>
      <Heading>No carrinho</Heading>
      <Body muted>{item.is_purchased ? 'Valores registrados para esta compra.' : 'O planejado não muda quando você registra o que comprou.'}</Body>
      <Field label={`Quantidade comprada (${unit})`} value={actualQuantity} onChangeText={setActualQuantity}
        placeholder={quantityInput(item.planned_quantity_milli)} keyboardType="decimal-pad" testID="actual-quantity" />
      <Field label={`Preço real por ${unit} (R$)`} value={actualPrice} onChangeText={setActualPrice}
        placeholder={item.estimated_unit_price_cents === null ? 'Preço não informado' : priceInput(item.estimated_unit_price_cents)}
        keyboardType="decimal-pad" testID="actual-price" />
      {item.estimated_unit_price_cents !== null && !item.is_purchased &&
        <Body muted>Preço planejado: {formatMoney(item.estimated_unit_price_cents)} por {unit}.</Body>}
      {!!item.is_purchased && !item.is_actual_price_confirmed &&
        <Body muted>O preço foi copiado do planejamento. Salve para confirmar o valor real.</Body>}
    </Section>
    {error && <ErrorMessage message={error} />}
    <ActionButton label="Salvar alterações" testID="save-item-edit" onPress={() => void save(false)} busy={busy} />
    {!item.is_purchased && <ActionButton label="Salvar e marcar item" testID="save-and-check" secondary onPress={() => void save(true)} busy={busy} />}
    <ActionButton label="Remover item" secondary onPress={remove} disabled={busy} />
  </Screen>;
}

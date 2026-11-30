import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ActionButton, Body, Choices, Divider, ErrorMessage, Field, Heading, Screen, Section } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, priceInput, type PurchaseUnit } from '@/features/shopping/calculations';
import { addProductToList, getItems, getLatestPrice, getProducts, registerAndAdd,
  type Product } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

const units: { value: PurchaseUnit; label: string }[] = [
  { value: 'un', label: 'Unidade' }, { value: 'kg', label: 'Quilo' },
  { value: 'L', label: 'Litro' }, { value: 'pct', label: 'Pacote' },
];

export default function AddItemScreen() {
  const { listId } = useLocalSearchParams<{ listId: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Product | null>(null);
  const [registerNew, setRegisterNew] = useState(false);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [unit, setUnit] = useState<PurchaseUnit>('un');
  const [quantity, setQuantity] = useState('1');
  const [price, setPrice] = useState('');
  const [priceDate, setPriceDate] = useState('');
  const [lastPrice, setLastPrice] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => getProducts(db, query), [db, query]);
  const { data: products, error: loadError, refresh } = useShoppingData(load);

  async function choose(product: Product) {
    setSelected(product);
    setRegisterNew(false);
    setError('');
    setPrice('');
    setPriceDate('');
    setLastPrice(null);
    try {
      const suggestion = await getLatestPrice(db, product.id);
      if (suggestion) {
        setPrice(priceInput(suggestion.price));
        setPriceDate(suggestion.date);
        setLastPrice(suggestion.price);
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível buscar o último preço.'); }
  }

  async function save() {
    setBusy(true);
    setError('');
    try {
      if (selected) await addProductToList(db, listId, selected.id, quantity, price);
      else if (registerNew) await registerAndAdd(db, listId, { name, brand, category, unit }, quantity, price);
      else throw new Error('Selecione um produto ou cadastre um novo.');
      router.back();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível adicionar o produto.';
      if (selected && message.includes('UNIQUE constraint failed')) {
        const existing = (await getItems(db, listId)).find((item) => item.product_id === selected.id);
        if (existing) {
          router.replace({ pathname: '/item/[id]', params: { id: existing.id } });
          return;
        }
      }
      setError(message);
    } finally { setBusy(false); }
  }

  return <Screen>
    <Stack.Screen options={{ title: 'Adicionar produto' }} />
    <Heading>{selected ? selected.name : registerNew ? 'Novo produto' : 'Encontre um produto'}</Heading>
    {!selected && !registerNew && <>
      <Field label="Buscar no catálogo" value={query} onChangeText={setQuery} placeholder="Nome ou marca" testID="product-search" />
      {loadError && <ErrorMessage message={loadError} onRetry={() => void refresh()} />}
      {products?.length ? <Section>
        {products.map((product, index) => <View key={product.id} style={{ gap: Spacing.three }}>
          {index > 0 && <Divider />}
          <Pressable testID={`select-${product.id}`} accessibilityRole="button" accessibilityLabel={`Selecionar ${product.name}${product.brand ? `, ${product.brand}` : ''}`}
            onPress={() => void choose(product)} style={{ minHeight: 56, justifyContent: 'center' }}>
            <Text style={{ ...Typography.body, color: colors.textPrimary }}>{product.name}</Text>
            <Text style={{ ...Typography.label, color: colors.textSecondary }}>{product.brand ?? product.purchase_unit}</Text>
          </Pressable>
        </View>)}
      </Section> : <Body muted>{query ? 'Nenhum produto encontrado.' : 'O catálogo está vazio. Cadastre o primeiro produto.'}</Body>}
      <ActionButton label="Cadastrar novo produto" testID="register-product" secondary onPress={() => {
        setName(query);
        setRegisterNew(true);
      }} />
    </>}
    {registerNew && <>
      <Field label="Nome do produto" value={name} onChangeText={setName} testID="product-name" />
      <Field label="Marca (opcional)" value={brand} onChangeText={setBrand} />
      <Field label="Categoria (opcional)" value={category} onChangeText={setCategory} />
      <Choices label="Unidade de compra" value={unit} onChange={setUnit} options={units} />
    </>}
    {(selected || registerNew) && <>
      {selected && <Body muted>{selected.brand ? `${selected.brand} · ` : ''}{selected.purchase_unit}</Body>}
      <Field label={`Quantidade planejada (${selected?.purchase_unit ?? unit})`} value={quantity}
        onChangeText={setQuantity} keyboardType="decimal-pad" testID="planned-quantity" />
      <Field label={`Preço estimado por ${selected?.purchase_unit ?? unit} (R$, opcional)`}
        value={price} onChangeText={setPrice} keyboardType="decimal-pad" testID="estimated-price" />
      {priceDate && lastPrice !== null && <Body muted>Último preço confirmado: {formatMoney(lastPrice)} em {priceDate}.
        Confirme se ainda é uma boa estimativa.</Body>}
      <Body muted>Se não souber o preço, deixe em branco. Grátis é R$ 0,00.</Body>
      {error && <ErrorMessage message={error} />}
      <ActionButton label="Adicionar à lista" testID="save-item" onPress={() => void save()} busy={busy} />
      <ActionButton label="Escolher outro produto" secondary onPress={() => {
        setSelected(null); setRegisterNew(false); setPrice(''); setPriceDate(''); setLastPrice(null);
      }} />
    </>}
  </Screen>;
}

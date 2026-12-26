import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { ActionButton, Body, Choices, Divider, ErrorMessage, Field, Heading, Screen, Section } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, formatQuantity, parseQuantity, priceInput, type PurchaseUnit } from '@/features/shopping/calculations';
import { packageUnits, productLabel, type PackageUnit } from '@/features/shopping/products';
import { addProductToList, getItemForProduct, getLatestPrice, getProducts, increasePlannedQuantity, registerAndAdd,
  type Product, type ShoppingItem } from '@/features/shopping/repository';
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
  const [packageSize, setPackageSize] = useState('');
  const [packageUnit, setPackageUnit] = useState<PackageUnit>('g');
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

  function offerIncrease(existing: ShoppingItem, product: Product) {
    const additional = formatQuantity(parseQuantity(quantity, existing.snapshot_purchase_unit), existing.snapshot_purchase_unit);
    Alert.alert('Produto já está na lista',
      `${productLabel(product)} já foi adicionado. Somar ${additional} ao planejado? O preço estimado atual será mantido.`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Editar item', onPress: () => router.replace({ pathname: '/item/[id]', params: { id: existing.id } }) },
        { text: 'Somar quantidade', onPress: () => {
          setBusy(true);
          void increasePlannedQuantity(db, existing.id, quantity).then(() => router.back())
            .catch((cause) => setError(cause instanceof Error ? cause.message : 'Não foi possível somar a quantidade.'))
            .finally(() => setBusy(false));
        } },
      ]);
  }

  async function save() {
    setBusy(true);
    setError('');
    try {
      if (selected) {
        const existing = await getItemForProduct(db, listId, selected.id);
        if (existing) {
          offerIncrease(existing, selected);
          return;
        }
        await addProductToList(db, listId, selected.id, quantity, price);
      }
      else if (registerNew) await registerAndAdd(db, listId, { name, brand, category, unit, packageSize, packageUnit }, quantity, price);
      else throw new Error('Selecione um produto ou cadastre um novo.');
      router.back();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível adicionar o produto.';
      if (selected && message.includes('UNIQUE constraint failed')) {
        const existing = await getItemForProduct(db, listId, selected.id);
        if (existing) {
          try { offerIncrease(existing, selected); }
          catch (validation) { setError(validation instanceof Error ? validation.message : 'Quantidade inválida.'); }
          return;
        }
      }
      setError(message);
    } finally { setBusy(false); }
  }

  return <Screen>
    <Stack.Screen options={{ title: 'Adicionar produto' }} />
    <Heading>{selected ? productLabel(selected) : registerNew ? 'Novo produto' : 'Encontre um produto'}</Heading>
    {!selected && !registerNew && <>
      <Field label="Buscar no catálogo" value={query} onChangeText={setQuery} placeholder="Nome ou marca" testID="product-search" />
      {loadError && <ErrorMessage message={loadError} onRetry={() => void refresh()} />}
      {products?.length ? <Section>
        {products.map((product, index) => <View key={product.id} style={{ gap: Spacing.three }}>
          {index > 0 && <Divider />}
          <Pressable testID={`select-${product.id}`} accessibilityRole="button" accessibilityLabel={`Selecionar ${productLabel(product)}, por ${product.purchase_unit}`}
            onPress={() => void choose(product)} style={{ minHeight: 56, justifyContent: 'center' }}>
            <Text style={{ ...Typography.body, color: colors.textPrimary }}>{productLabel(product)}</Text>
            <Text style={{ ...Typography.label, color: colors.textSecondary }}>Compra por {product.purchase_unit}</Text>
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
      <Field label="Conteúdo da embalagem (opcional)" value={packageSize} onChangeText={setPackageSize}
        keyboardType="decimal-pad" placeholder="Ex.: 500" />
      {!!packageSize.trim() && <Choices label="Unidade da embalagem" value={packageUnit} onChange={setPackageUnit}
        options={packageUnits.map(value => ({ value, label: value }))} />}
    </>}
    {(selected || registerNew) && <>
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

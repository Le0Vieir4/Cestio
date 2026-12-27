import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { AmountPanel, DetailRow } from '@/components/shopping-details';
import { ActionButton, Body, Choices, ErrorMessage, Field, Heading, LoadingScreen, Screen, Section } from '@/components/shopping-ui';
import { displayDate, quantityInput, type PurchaseUnit } from '@/features/shopping/calculations';
import { changesVariant, packageUnits, productLabel, type PackageUnit } from '@/features/shopping/products';
import { archiveProduct, createProduct, editProduct, getLatestPrice, getProduct, reactivateProduct, type Product } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';

export default function NewProductScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const db = useSQLiteContext();
  const load = useCallback(async () => id ? {
    product: await getProduct(db, id), latest: await getLatestPrice(db, id),
  } : { product: null, latest: null }, [db, id]);
  const { data, error, refresh } = useShoppingData(load);
  if (error) return <Screen><ErrorMessage message={error} onRetry={() => void refresh()} /></Screen>;
  if (!data) return <LoadingScreen />;
  return <ProductForm key={data.product?.id} {...data} />;
}

function ProductForm({ product, latest }: { product: Product | null; latest: { price: number; date: string } | null }) {
  const db = useSQLiteContext();
  const router = useRouter();
  const [editing, setEditing] = useState(!product);
  const [name, setName] = useState(product?.name ?? '');
  const [brand, setBrand] = useState(product?.brand ?? '');
  const [category, setCategory] = useState(product?.category ?? '');
  const [unit, setUnit] = useState<PurchaseUnit>(product?.purchase_unit ?? 'un');
  const [packageSize, setPackageSize] = useState(product?.package_size_milli ? quantityInput(product.package_size_milli) : '');
  const [packageUnit, setPackageUnit] = useState<PackageUnit>(product?.package_unit ?? 'g');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(action: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await action();
      router.back();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível salvar o produto.'); }
    finally { setBusy(false); }
  }

  function save() {
    const input = { name, brand, category, unit, packageSize, packageUnit };
    if (!product) return void submit(() => createProduct(db, input));
    const update = () => void submit(() => editProduct(db, product.id, input));
    try {
      if (!name.trim()) throw new Error('Informe um nome.');
      if (!changesVariant(product, input)) return update();
      Alert.alert('Criar uma nova versão?', 'A marca, a unidade ou a embalagem mudou. O produto original continuará no catálogo com seus preços anteriores.', [
        { text: 'Cancelar', style: 'cancel' }, { text: 'Criar produto', onPress: update },
      ]);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Confira os dados.'); }
  }

  if (product && !editing) return <Screen>
    <Stack.Screen options={{ title: 'Detalhes do produto' }} />
    {latest ? <AmountPanel icon="sell" title={productLabel(product)} label="Último preço confirmado"
      cents={latest.price} caption={`Por ${product.purchase_unit} · Compra de ${displayDate(latest.date)}`} /> :
      <><Heading>{productLabel(product)}</Heading><Body muted>Nenhum preço confirmado ainda.</Body></>}
    <Section>
      <DetailRow label="Unidade de compra" value={product.purchase_unit} />
      {product.category && <DetailRow label="Categoria" value={product.category} />}
      <DetailRow label="Status" value={product.archived_at ? 'Arquivado' : 'Ativo'} />
    </Section>
    {error && <ErrorMessage message={error} />}
    {product.archived_at ? <>
      <Body>Produto arquivado. Reative para usá-lo em novas listas.</Body>
      <ActionButton icon="unarchive" label="Reativar produto" busy={busy} onPress={() => void submit(() => reactivateProduct(db, product.id))} />
    </> : <>
      <ActionButton icon="edit" label="Editar produto" disabled={busy} onPress={() => setEditing(true)} />
      <ActionButton icon="archive" secondary label="Arquivar produto" busy={busy} onPress={() =>
        Alert.alert('Arquivar produto?', 'As listas e compras anteriores serão preservadas. Você pode reativar o produto em Arquivados.', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Arquivar', style: 'destructive', onPress: () => void submit(() => archiveProduct(db, product.id)) },
        ])} />
    </>}
  </Screen>;

  return <Screen>
    <Stack.Screen options={{ title: product ? 'Editar produto' : 'Novo produto' }} />
    <Body muted>{product ? 'Corrija o nome ou a categoria sem alterar as listas existentes. Alterar marca, unidade ou embalagem cria outro produto.' :
      'Você também pode cadastrar produtos ao adicioná-los a uma lista.'}</Body>
    <Field label="Nome do produto" value={name} onChangeText={setName} />
    <Field label="Marca (opcional)" value={brand} onChangeText={setBrand} />
    <Field label="Categoria (opcional)" value={category} onChangeText={setCategory} />
    <Choices label="Unidade de compra" value={unit} onChange={setUnit} options={[
      { value: 'un', label: 'Unidade' }, { value: 'kg', label: 'Quilo' },
      { value: 'L', label: 'Litro' }, { value: 'pct', label: 'Pacote' },
    ]} />
    <Field label="Conteúdo da embalagem (opcional)" value={packageSize} onChangeText={setPackageSize}
      keyboardType="decimal-pad" placeholder="Ex.: 500" />
    {!!packageSize.trim() && <Choices label="Unidade da embalagem" value={packageUnit} onChange={setPackageUnit}
      options={packageUnits.map(value => ({ value, label: value }))} />}
    {error && <ErrorMessage message={error} />}
    <ActionButton label={product ? 'Salvar alterações' : 'Salvar produto'} onPress={save} busy={busy} />
  </Screen>;
}

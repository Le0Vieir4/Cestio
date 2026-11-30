import { Stack, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { ActionButton, Body, Choices, ErrorMessage, Field, Heading, Screen } from '@/components/shopping-ui';
import { type PurchaseUnit } from '@/features/shopping/calculations';
import { createProduct } from '@/features/shopping/repository';

export default function NewProductScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [unit, setUnit] = useState<PurchaseUnit>('un');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setError('');
    try {
      await createProduct(db, { name, brand, category, unit });
      router.back();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Não foi possível cadastrar o produto.'); }
    finally { setBusy(false); }
  }

  return <Screen>
    <Stack.Screen options={{ title: 'Novo produto' }} />
    <Heading>Cadastre um produto</Heading>
    <Body muted>Você também pode cadastrar produtos ao adicioná-los a uma lista.</Body>
    <Field label="Nome do produto" value={name} onChangeText={setName} />
    <Field label="Marca (opcional)" value={brand} onChangeText={setBrand} />
    <Field label="Categoria (opcional)" value={category} onChangeText={setCategory} />
    <Choices label="Unidade de compra" value={unit} onChange={setUnit} options={[
      { value: 'un', label: 'Unidade' }, { value: 'kg', label: 'Quilo' },
      { value: 'L', label: 'Litro' }, { value: 'pct', label: 'Pacote' },
    ]} />
    {error && <ErrorMessage message={error} />}
    <ActionButton label="Salvar produto" onPress={() => void save()} busy={busy} />
  </Screen>;
}

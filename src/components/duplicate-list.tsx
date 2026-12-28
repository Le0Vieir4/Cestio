import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, Body, ErrorMessage, Field, Heading } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { productLabel } from '@/features/shopping/products';
import { archivedListProducts, duplicateList, getProducts, type Product, type ShoppingItem } from '@/features/shopping/repository';
import { useTheme } from '@/hooks/use-theme';

type Resolution = {
  archived: Product[];
  alternatives: Product[];
  choices: Map<string, string>;
};

export function DuplicateList({ id, items, history = false, disabled = false }: {
  id: string; items: ShoppingItem[]; history?: boolean; disabled?: boolean;
}) {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [resolution, setResolution] = useState<Resolution | null>(null);

  function cancel() {
    if (lock.current) return;
    setResolution(null);
    setQuery('');
    setError('');
  }

  async function duplicate(choices?: Map<string, string>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      if (!choices) {
        const archived = await archivedListProducts(db, id);
        if (archived.length) {
          const used = new Set(items.map(item => item.product_id));
          const alternatives = (await getProducts(db)).filter(product => !used.has(product.id));
          setResolution({ archived, alternatives, choices: new Map() });
          return;
        }
      }
      const created = await duplicateList(db, id, choices);
      setResolution(null);
      const destination = { pathname: '/list/[id]' as const, params: { id: created } };
      if (history) router.navigate(destination);
      else router.push(destination);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Não foi possível duplicar a lista.';
      if (choices) setError(message);
      else Alert.alert('Não foi possível duplicar', message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const current = resolution?.archived[resolution.choices.size];
  function choose(product: Product) {
    if (!resolution || !current || lock.current) return;
    const choices = new Map(resolution.choices).set(current.id, product.id);
    setResolution({ ...resolution, choices });
    setQuery('');
    setError('');
  }

  const used = new Set(resolution?.choices.values());
  const search = query.trim().toLocaleLowerCase('pt-BR');
  const candidates = resolution?.alternatives.filter(p => p.purchase_unit === current?.purchase_unit &&
    !used.has(p.id) && productLabel(p).toLocaleLowerCase('pt-BR').includes(search));
  const names = new Map(resolution?.alternatives.map(p => [p.id, productLabel(p)]));

  return <>
    {history ? <ActionButton icon="content_copy" label="Duplicar como nova lista" testID="duplicate-purchase"
      onPress={() => void duplicate()} busy={busy} /> :
      <Pressable accessibilityRole="button" accessibilityLabel="Duplicar lista"
        accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={() => void duplicate()}
        style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.two }}>
        <Text style={{ color: colors.actionPrimary }}>{busy ? 'Duplicando…' : 'Duplicar'}</Text>
      </Pressable>}
    {resolution && <Modal visible accessibilityViewIsModal onRequestClose={cancel} statusBarTranslucent navigationBarTranslucent>
      <SafeAreaProvider style={{ backgroundColor: colors.canvas }}>
        <SafeAreaView style={{ flex: 1, padding: Spacing.five, gap: Spacing.three }}>
          {current ? <FlatList key={current.id} keyboardShouldPersistTaps="handled" data={candidates}
            keyExtractor={p => p.id}
            ListHeaderComponent={<View style={{ gap: Spacing.three, marginBottom: Spacing.three }}>
              <Body muted>Produto arquivado {resolution.choices.size + 1} de {resolution.archived.length}</Body>
              <Heading>{productLabel(current)}</Heading>
              <Body>Reative no catálogo ou escolha outro produto para a cópia. A lista original não muda.</Body>
              <ActionButton label="Reativar ao duplicar" onPress={() => choose(current)} />
              <Field label={`Substituir por um produto em ${current.purchase_unit}`} value={query}
                placeholder="Buscar nome ou marca" onChangeText={setQuery} />
            </View>}
            ListEmptyComponent={<Body muted>Nenhum substituto disponível nessa unidade fora da lista.</Body>}
            renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => choose(item)}
              style={{ minHeight: 56, justifyContent: 'center', borderBottomWidth: 1, borderColor: colors.borderSubtle }}>
              <Text style={{ ...Typography.body, color: colors.actionPrimary }}>{productLabel(item)}</Text>
            </Pressable>} /> :
            <FlatList data={resolution.archived} keyExtractor={p => p.id}
              ListHeaderComponent={<View style={{ gap: Spacing.three, marginBottom: Spacing.four }}>
                <Heading>Revisar nova lista</Heading>
                <Body muted>Confira as quantidades e os preços estimados na cópia. Sem preço confirmado, usamos a estimativa anterior.</Body>
              </View>}
              renderItem={({ item }) => <View style={{ paddingVertical: Spacing.two }}>
                <Body>{productLabel(item)}</Body>
                <Body muted>{resolution.choices.get(item.id) === item.id ? 'Reativar no catálogo' :
                  `Substituir por ${names.get(resolution.choices.get(item.id)!)}`}</Body>
              </View>} />}
          {!!error && <ErrorMessage message={error} />}
          {!current && <ActionButton label="Criar cópia" busy={busy} onPress={() => void duplicate(resolution.choices)} />}
          {resolution.choices.size > 0 && <ActionButton secondary label="Rever escolha anterior" disabled={busy} onPress={() => {
            const choices = new Map(resolution.choices);
            choices.delete(resolution.archived[choices.size - 1].id);
            setResolution({ ...resolution, choices });
            setQuery('');
            setError('');
          }} />}
          <ActionButton secondary label="Cancelar" disabled={busy} onPress={cancel} />
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>}
  </>;
}

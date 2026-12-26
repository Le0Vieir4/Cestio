import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { ActionButton, Body, Choices, ErrorMessage, Field, Heading, LoadingScreen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney } from '@/features/shopping/calculations';
import { productLabel } from '@/features/shopping/products';
import { getCatalogProducts } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

export default function ProductsScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'active' | 'archived'>('active');
  const load = useCallback(async () => ({ query, filter, products: await getCatalogProducts(db, query, filter === 'archived') }), [db, query, filter]);
  const { data, error: loadError, refresh } = useShoppingData(load);
  const currentData = data?.query === query && data.filter === filter ? data : null;

  if (!data && !loadError) return <LoadingScreen />;
  return <FlatList data={loadError ? [] : currentData?.products ?? []}
    keyExtractor={(product) => product.id} contentInsetAdjustmentBehavior="automatic"
    keyboardShouldPersistTaps="handled" style={{ flex: 1, backgroundColor: colors.canvas }}
    contentContainerStyle={{ padding: Spacing.five, paddingBottom: Spacing.eight, flexGrow: 1 }}
    ListHeaderComponentStyle={{ marginBottom: Spacing.four }}
    ListHeaderComponent={<View style={{ gap: Spacing.four }}>
      <Heading>Seu catálogo</Heading>
      <ActionButton label="Cadastrar produto" onPress={() => router.push('/new-product')} />
      <Field label="Buscar produto" value={query} onChangeText={setQuery} placeholder="Nome ou marca" />
      <Choices label="Exibir produtos" value={filter} onChange={setFilter}
        options={[{ value: 'active', label: 'Ativos' }, { value: 'archived', label: 'Arquivados' }]} />
      {loadError && <ErrorMessage message={loadError} onRetry={() => void refresh()} />}
    </View>}
    ListEmptyComponent={!loadError ? <View style={{ marginTop: Spacing.four }}><Body muted>
      {!currentData ? 'Buscando produtos…' : query ?
        'Nenhum produto corresponde à busca.' : filter === 'archived' ? 'Nenhum produto arquivado.' :
        'Nenhum produto ativo. Cadastre um ou adicione diretamente de uma lista.'}
    </Body></View> : undefined}
    renderItem={({ item: product }) => <Pressable accessibilityRole="button"
      onPress={() => router.push({ pathname: '/new-product', params: { id: product.id } })}
      style={({ pressed }) => ({ gap: Spacing.two, backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
        padding: Spacing.four, borderBottomWidth: 1, borderColor: colors.borderSubtle })}>
      <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{productLabel(product)}</Text>
      <Body muted>{[product.category, `Compra por ${product.purchase_unit}`].filter(Boolean).join(' · ')}</Body>
      {product.latest_price_cents !== null ? <Body muted>
        Último preço confirmado: {formatMoney(product.latest_price_cents)}/{product.purchase_unit} em {product.latest_price_date?.split('-').reverse().join('/')}
      </Body> : <Body muted>Nenhum preço confirmado ainda</Body>}
      <Text style={{ ...Typography.label, color: colors.actionPrimary }}>{product.archived_at ? 'Ver e reativar' : 'Ver e editar'}</Text>
    </Pressable>} />;
}

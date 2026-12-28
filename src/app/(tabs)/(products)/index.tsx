import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';

import { SegmentedFilter } from '@/components/list-summary';
import { EmptyState } from '@/components/shopping-details';
import { ShoppingIcon } from '@/components/shopping-icon';
import { ActionButton, Body, ErrorMessage, Heading, LoadingScreen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { displayDate, formatMoney } from '@/features/shopping/calculations';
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
    contentContainerStyle={{ paddingHorizontal: Spacing.five, paddingTop: Spacing.two, paddingBottom: Spacing.eight, flexGrow: 1 }}
    ListHeaderComponentStyle={{ marginBottom: Spacing.four }}
    ListHeaderComponent={<View style={{ gap: Spacing.four }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 52,
        backgroundColor: colors.surface, borderRadius: 16, paddingLeft: Spacing.four,
        borderWidth: 1, borderColor: colors.borderStrong }}>
        <ShoppingIcon name="search" color={colors.textSecondary} />
        <TextInput accessibilityRole="search" accessibilityLabel="Buscar produto" placeholder="Buscar por nome ou marca"
          placeholderTextColor={colors.textSecondary} value={query} onChangeText={setQuery}
          returnKeyType="search" style={{ flex: 1, minHeight: 50, fontSize: 16, color: colors.textPrimary }} />
        {!!query && <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={() => setQuery('')}
          style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
          <ShoppingIcon name="close" color={colors.textPrimary} />
        </Pressable>}
      </View>
      <SegmentedFilter label="Exibir produtos" testID="catalog-filter" value={filter} onChange={setFilter}
        options={[['active', 'Ativos'], ['archived', 'Arquivados']]} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center',
        justifyContent: 'space-between', gap: Spacing.two }}>
        <Heading>{filter === 'active' ? 'Catálogo' : 'Arquivados'}</Heading>
        <ActionButton icon="add" label="Novo produto" onPress={() => router.push('/new-product')} />
      </View>
      {loadError && <ErrorMessage message={loadError} onRetry={() => void refresh()} />}
    </View>}
    ListEmptyComponent={loadError ? undefined : !currentData ? <Body muted>Buscando produtos…</Body> :
      query.trim() ? <EmptyState icon="search_off" title="Nenhum resultado" description="Tente outro nome ou marca, ou limpe a busca." /> :
      filter === 'archived' ? <EmptyState icon="archive" title="Nenhum produto arquivado" description="Os produtos arquivados ficam aqui para você reativar quando precisar." /> :
      <EmptyState icon="shopping_basket" title="Seu catálogo começa aqui" description="Cadastre um produto ou adicione um direto na sua lista." />}
    renderItem={({ item: product, index }) => <Pressable accessibilityRole="button"
      accessibilityHint={product.archived_at ? 'Abrir detalhes para reativar' : 'Abrir detalhes para editar ou arquivar'}
      onPress={() => router.push({ pathname: '/new-product', params: { id: product.id } })}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: Spacing.two,
        backgroundColor: pressed ? colors.surfaceSubtle : colors.surface, padding: Spacing.four,
        borderTopLeftRadius: index ? 0 : 16, borderTopRightRadius: index ? 0 : 16,
        borderBottomLeftRadius: index === (currentData?.products.length ?? 0) - 1 ? 16 : 0,
        borderBottomRightRadius: index === (currentData?.products.length ?? 0) - 1 ? 16 : 0,
        borderTopWidth: index ? 1 : 0, borderColor: colors.borderSubtle })}>
      <View style={{ flex: 1, gap: Spacing.one }}>
        <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{productLabel(product)}</Text>
        <Text style={{ ...Typography.label, color: colors.textSecondary }}>
          {[product.category, `Compra por ${product.purchase_unit}`].filter(Boolean).join(' · ')}
        </Text>
        {product.latest_price_cents !== null && product.latest_price_date ?
          <Text style={{ ...Typography.label, color: colors.textSecondary }}>
            Último preço: <Text style={{ fontWeight: '700', color: colors.actionPrimary }}>{formatMoney(product.latest_price_cents)}</Text>
            {' · '}{displayDate(product.latest_price_date)}
          </Text> : <Text style={{ ...Typography.label, color: colors.textSecondary }}>Sem preço confirmado</Text>}
      </View>
      <ShoppingIcon name="chevron_right" color={colors.textSecondary} />
    </Pressable>} />;
}

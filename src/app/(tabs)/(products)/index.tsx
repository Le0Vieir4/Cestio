import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';

import { ActionButton, Body, ErrorMessage, Field, Heading, LoadingScreen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney } from '@/features/shopping/calculations';
import { archiveProduct, getCatalogProducts } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

export default function ProductsScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async () => ({ query, products: await getCatalogProducts(db, query) }), [db, query]);
  const { data, error: loadError, refresh } = useShoppingData(load);
  const currentData = data?.query === query ? data : null;

  function archive(id: string, name: string) {
    Alert.alert('Arquivar produto?', `${name} sairá do catálogo, mas as compras anteriores serão preservadas.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Arquivar', style: 'destructive', onPress: () => {
        void archiveProduct(db, id).then(refresh).catch((cause) => setError(cause.message));
      } },
    ]);
  }

  if (!data && !loadError) return <LoadingScreen />;
  return <FlatList data={loadError ? [] : currentData?.products ?? []}
    keyExtractor={(product) => product.id} contentInsetAdjustmentBehavior="automatic"
    keyboardShouldPersistTaps="handled" style={{ flex: 1, backgroundColor: colors.canvas }}
    contentContainerStyle={{ padding: Spacing.five, paddingBottom: Spacing.eight, flexGrow: 1 }}
    ListHeaderComponentStyle={{ marginBottom: Spacing.four }}
    ListHeaderComponent={<View style={{ gap: Spacing.four }}>
      <Heading>Seu catálogo</Heading>
      <Body muted>Produtos ficam disponíveis para as próximas listas.</Body>
      <ActionButton label="Cadastrar produto" onPress={() => router.push('/new-product')} />
      <Field label="Buscar produto" value={query} onChangeText={setQuery} placeholder="Nome ou marca" />
      {loadError && <ErrorMessage message={loadError} onRetry={() => void refresh()} />}
      {error && <ErrorMessage message={error} />}
    </View>}
    ListEmptyComponent={!loadError ? <View style={{ marginTop: Spacing.four }}><Body muted>
      {!currentData ? 'Buscando produtos…' : query ?
        'Nenhum produto corresponde à busca.' : 'Nenhum produto cadastrado. Cadastre um ou adicione diretamente de uma lista.'}
    </Body></View> : undefined}
    renderItem={({ item: product }) => <View style={{ gap: Spacing.two, backgroundColor: colors.surface,
      padding: Spacing.four, borderBottomWidth: 1, borderColor: colors.borderSubtle }}>
      <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{product.name}</Text>
      <Body muted>{[product.brand, product.category, product.purchase_unit].filter(Boolean).join(' · ')}</Body>
      {product.latest_price_cents !== null ? <Body muted>
        Último preço confirmado: {formatMoney(product.latest_price_cents)}/{product.purchase_unit} em {product.latest_price_date}
      </Body> : <Body muted>Nenhum preço confirmado ainda</Body>}
      <Pressable accessibilityRole="button" accessibilityLabel={`Arquivar ${product.name}`}
        onPress={() => archive(product.id, product.name)}
        style={{ minHeight: 48, alignSelf: 'flex-start', justifyContent: 'center', paddingRight: Spacing.four }}>
        <Text style={{ ...Typography.label, color: colors.textSecondary }}>Arquivar produto</Text>
      </Pressable>
    </View>} />;
}

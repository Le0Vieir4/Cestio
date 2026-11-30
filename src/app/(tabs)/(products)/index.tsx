import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { ActionButton, Body, Divider, ErrorMessage, Field, Heading, LoadingScreen, Screen, Section } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney } from '@/features/shopping/calculations';
import { archiveProduct, getLatestPrice, getProducts } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

export default function ProductsScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    const products = await getProducts(db, query);
    const prices = await Promise.all(products.map((product) => getLatestPrice(db, product.id)));
    return { products, prices };
  }, [db, query]);
  const { data, error: loadError, refresh } = useShoppingData(load);

  function archive(id: string, name: string) {
    Alert.alert('Arquivar produto?', `${name} sairá do catálogo, mas as compras anteriores serão preservadas.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Arquivar', style: 'destructive', onPress: () => {
        void archiveProduct(db, id).then(refresh).catch((cause) => setError(cause.message));
      } },
    ]);
  }

  if (!data && !loadError) return <LoadingScreen />;
  return <Screen>
    <Heading>Seu catálogo</Heading>
    <Body muted>Produtos ficam disponíveis para as próximas listas.</Body>
    <ActionButton label="Cadastrar produto" onPress={() => router.push('/new-product')} />
    <Field label="Buscar produto" value={query} onChangeText={setQuery} placeholder="Nome ou marca" />
    {loadError && <ErrorMessage message={loadError} onRetry={() => void refresh()} />}
    {error && <ErrorMessage message={error} />}
    {data?.products.length ? <Section>
      {data.products.map((product, index) => <View key={product.id} style={{ gap: Spacing.two }}>
        {index > 0 && <Divider />}
        <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{product.name}</Text>
        <Body muted>{[product.brand, product.category, product.purchase_unit].filter(Boolean).join(' · ')}</Body>
        {data.prices[index] ? <Body muted>Último preço confirmado: {formatMoney(data.prices[index]!.price)}
          /{product.purchase_unit} em {data.prices[index]!.date}</Body> : <Body muted>Nenhum preço confirmado ainda</Body>}
        <Pressable accessibilityRole="button" accessibilityLabel={`Arquivar ${product.name}`}
          onPress={() => archive(product.id, product.name)}
          style={{ minHeight: 48, alignSelf: 'flex-start', justifyContent: 'center', paddingRight: Spacing.four }}>
          <Text style={{ ...Typography.label, color: colors.textSecondary }}>Arquivar produto</Text>
        </Pressable>
      </View>)}
    </Section> : !loadError && <Body muted>{query ? 'Nenhum produto corresponde à busca.' : 'Nenhum produto cadastrado. Cadastre um ou adicione diretamente de uma lista.'}</Body>}
  </Screen>;
}

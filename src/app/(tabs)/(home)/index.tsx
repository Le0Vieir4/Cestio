import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ActionButton, Body, Divider, ErrorMessage, Heading, LoadingScreen, Screen, Section } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { formatMoney, localDate, summarize } from '@/features/shopping/calculations';
import { getActiveLists, getHistory, getItems } from '@/features/shopping/repository';
import { useShoppingData } from '@/features/shopping/use-shopping-data';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const db = useSQLiteContext();
  const router = useRouter();
  const colors = useTheme();
  const month = localDate().slice(0, 7);
  const load = useCallback(async () => {
    const [lists, history] = await Promise.all([getActiveLists(db), getHistory(db, month)]);
    const monthlyCents = (await Promise.all(history.map(async (list) =>
      summarize(await getItems(db, list.id)).cartCents))).reduce((sum, amount) => sum + amount, 0);
    return { lists, monthlyCents };
  }, [db, month]);
  const { data, error, refresh } = useShoppingData(load);

  if (!data && !error) return <LoadingScreen />;
  return (
    <Screen>
      <View style={{ gap: Spacing.two }}>
        <Text style={{ ...Typography.screenHeading, color: colors.textPrimary, fontWeight: '700' }}>cestio</Text>
        <Body muted>Suas compras, no seu ritmo.</Body>
      </View>
      {error ? <ErrorMessage message={error} onRetry={() => void refresh()} /> : <>
        <Section>
          <Body muted>Compras finalizadas neste mês</Body>
          <Text selectable style={{ fontSize: 32, lineHeight: 40, fontWeight: '700',
            fontVariant: ['tabular-nums'], color: colors.textPrimary }}>
            {formatMoney(data?.monthlyCents ?? 0)}
          </Text>
        </Section>
        <ActionButton label="Nova lista" testID="new-list" onPress={() => router.push('/new-list')} />
        <Heading>Listas em andamento</Heading>
        {data?.lists.length ? <Section>
          {data.lists.map((list, index) => <View key={list.id} style={{ gap: Spacing.three }}>
            {index > 0 && <Divider />}
            <Pressable accessibilityRole="button" accessibilityLabel={`Abrir ${list.name}`}
              onPress={() => router.push({ pathname: '/list/[id]', params: { id: list.id } })}
              style={{ minHeight: 56, justifyContent: 'center', gap: Spacing.one }}>
              <Text style={{ ...Typography.body, fontWeight: '600', color: colors.textPrimary }}>{list.name}</Text>
              <Text style={{ ...Typography.label, color: colors.textSecondary }}>
                {list.checked_count} de {list.item_count} itens marcados · {list.status === 'draft' ? 'Rascunho' : 'Em andamento'}
              </Text>
            </Pressable>
          </View>)}
        </Section> : <Body muted>Nenhuma lista por enquanto. Crie uma para começar sua próxima compra.</Body>}
      </>}
    </Screen>
  );
}

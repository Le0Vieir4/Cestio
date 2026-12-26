import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, Divider, ErrorMessage, Screen } from '@/components/shopping-ui';
import { Spacing, Typography } from '@/constants/theme';
import { dismissOnboarding } from '@/db/onboarding';
import { useTheme } from '@/hooks/use-theme';

const steps = [
  ['Crie sua lista', 'Adicione produtos e quantidades. Se souber o preço, inclua uma estimativa.'],
  ['Acompanhe o carrinho', 'Marque o que pegar e ajuste os preços. Só os itens marcados entram no total.'],
  ['Finalize sua compra', 'Confira os valores e finalize. No Histórico, você pode reutilizar a lista.'],
];

export function Basket() {
  const colors = useTheme();
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants"
      style={{ width: 116, height: 88, alignSelf: 'center', alignItems: 'center' }}>
      <View style={{ position: 'absolute', left: 19, top: 2, width: 23, height: 64, borderRadius: 14,
        backgroundColor: colors.financialSecondary, transform: [{ rotate: '-26deg' }] }}>
        {[10, 20, 30].map(top => <View key={top} style={{ position: 'absolute', top, left: 4, width: 12,
          height: 3, borderRadius: 2, backgroundColor: colors.financialSurface, transform: [{ rotate: '-20deg' }] }} />)}
      </View>
      <View style={{ position: 'absolute', top: 13, right: 17, width: 42, height: 42, borderRadius: 21,
        backgroundColor: colors.actionPrimary }} />
      <View style={{ position: 'absolute', top: 0, right: 19, width: 19, height: 12, borderTopLeftRadius: 14,
        borderBottomRightRadius: 14, backgroundColor: colors.financialSecondary }} />
      <View style={{ position: 'absolute', bottom: 0, width: 94, height: 44, borderBottomLeftRadius: 20,
        borderBottomRightRadius: 20, backgroundColor: colors.financialSurface, flexDirection: 'row',
        alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
        {[1, 2, 3].map(key => <View key={key} style={{ width: 6, height: 22, borderRadius: 3,
          backgroundColor: colors.financialSecondary }} />)}
      </View>
      <View style={{ position: 'absolute', top: 35, width: 110, height: 12, borderRadius: 6,
        backgroundColor: colors.financialSurface, borderWidth: 2, borderColor: colors.financialSecondary }} />
    </View>
  );
}

export function Onboarding({ replay = false, onClose }: { replay?: boolean; onClose: () => void }) {
  const colors = useTheme();
  const db = useSQLiteContext();
  const router = useRouter();
  const saving = useRef(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function finish(create: boolean) {
    if (saving.current) return;
    if (!replay) {
      saving.current = true;
      setBusy(true);
      setFailed(false);
      try {
        await dismissOnboarding(db);
      } catch {
        saving.current = false;
        setBusy(false);
        setFailed(true);
        return;
      }
    }
    onClose();
    if (create) router.push('/new-list');
  }

  return (
    <Modal visible onRequestClose={() => void finish(false)} statusBarTranslucent navigationBarTranslucent>
      <SafeAreaProvider style={{ backgroundColor: colors.canvas }}>
        <SafeAreaView style={{ flex: 1 }}>
          <Screen>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Text style={{ ...Typography.sectionHeading, color: colors.actionPrimary }}>cestio</Text>
              {!replay && <Pressable accessibilityRole="button" disabled={busy} onPress={() => void finish(false)}
                style={{ minHeight: 48, minWidth: 48, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ ...Typography.body, color: colors.actionPrimary }}>Pular</Text>
              </Pressable>}
            </View>
            <View style={{ flexGrow: 1, justifyContent: 'center', gap: Spacing.four }}>
              <Basket />
              <Text accessibilityRole="header" style={{ ...Typography.screenHeading, textAlign: 'center', color: colors.actionPrimary }}>
                Suas compras sob controle.
              </Text>
            </View>
            <Divider />
            {steps.map(([title, description], index) => (
              <View key={title} accessible accessibilityLabel={`${index + 1} de ${steps.length}. ${title}. ${description}`}
                style={{ flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.three }}>
                <View style={{ minWidth: 32, minHeight: 32, borderRadius: 16, alignItems: 'center',
                  justifyContent: 'center', backgroundColor: colors.surfaceSubtle }}>
                  <Text style={{ ...Typography.body, fontWeight: '700', color: colors.actionPrimary }}>{index + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ ...Typography.body, fontWeight: '700', color: colors.textPrimary }}>{title}</Text>
                  <Text style={{ ...Typography.body, color: colors.textSecondary }}>{description}</Text>
                </View>
              </View>
            ))}
            <View style={{ flexGrow: 0.5, justifyContent: 'flex-end', gap: Spacing.four }}>
              <Text style={{ ...Typography.label, textAlign: 'center', color: colors.textSecondary }}>
                Funciona sem internet e sem cadastro. Seus dados ficam neste aparelho.
              </Text>
              {failed && <ErrorMessage message="Não foi possível salvar sua escolha. Tente novamente." />}
              <ActionButton label={replay ? 'Voltar aos ajustes' : 'Criar primeira lista'}
                busy={busy} onPress={() => void finish(!replay)} />
            </View>
          </Screen>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

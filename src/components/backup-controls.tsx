import { useNavigation } from 'expo-router';
import { StackActions, type NavigationProp } from 'expo-router/react-navigation';
import { useSQLiteContext } from 'expo-sqlite';
import { useRef, useState } from 'react';
import { Alert, Modal, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton, Body, ErrorMessage, Heading, Screen, Section } from '@/components/shopping-ui';
import { ActionRow, DetailRow } from '@/components/shopping-details';
import { Spacing } from '@/constants/theme';
import { previewBackup, replaceFromBackup, shareBackup } from '@/features/backup/files';
import { BackupError } from '@/features/backup/format';
import { useTheme } from '@/hooks/use-theme';

export function BackupControls() {
  const db = useSQLiteContext();
  const settings = useNavigation();
  const colors = useTheme();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof previewBackup>>>(null);

  async function run(task: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try { await task(); }
    catch (cause) {
      setError(cause instanceof BackupError ? cause.message :
        'Não foi possível concluir a operação. Confira o arquivo e o espaço disponível e tente novamente.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function cancel() {
    if (!lock.current) {
      setPreview(null);
      setError('');
    }
  }

  function confirm() {
    if (!preview) return;
    Alert.alert('Substituir todos os dados?', 'As listas, os produtos e o histórico atuais serão substituídos. Não haverá mesclagem.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Substituir', style: 'destructive', onPress: () => void run(async () => {
        const stack = settings.getParent()?.getParent<NavigationProp<{ '(tabs)': undefined }>>();
        if (!stack?.getState().routeNames.includes('(tabs)')) {
          throw new BackupError('Abra Ajustes novamente antes de restaurar.');
        }
        await replaceFromBackup(db, preview.json);
        setPreview(null);
        // Remove editors and detail routes that reference the previous database contents.
        stack.dispatch({ ...StackActions.replace('(tabs)'), target: stack.getState().key });
        Alert.alert('Backup restaurado', 'A cópia anterior está disponível em Ajustes.');
      }) },
    ]);
  }

  return <Section>
    <Body>As compras ficam neste aparelho. Salve um backup fora dele para recuperar os dados após perda ou desinstalação.</Body>
    <Body muted>O arquivo contém seu histórico sem criptografia. Compartilhe apenas com destinos de confiança.</Body>
    <ActionButton icon="upload" label="Exportar backup" disabled={busy} onPress={() => void run(() => shareBackup(db))} />
    <ActionRow icon="download" label="Restaurar arquivo" disabled={busy}
      hint="Escolha um backup salvo para substituir os dados atuais."
      onPress={() => void run(async () => setPreview(await previewBackup(false)))} />
    <ActionRow icon="restore" label="Recuperar cópia anterior" disabled={busy}
      hint="Abra a cópia de segurança criada antes da última restauração."
      onPress={() => void run(async () => setPreview(await previewBackup(true)))} />
    {!!error && !preview && <ErrorMessage message={error} />}
    {preview && <Modal visible accessibilityViewIsModal onRequestClose={cancel}
      statusBarTranslucent navigationBarTranslucent>
      <SafeAreaProvider style={{ backgroundColor: colors.canvas }}>
        <SafeAreaView style={{ flex: 1 }}>
          <Screen>
            <Heading>Revisar backup</Heading>
            <Section>
              <Body>Exportado em {preview.date}</Body>
              <DetailRow label="Produtos" value={preview.products} />
              <DetailRow label="Listas" value={preview.lists} />
              <DetailRow label="Compras finalizadas" value={preview.purchases} />
              <DetailRow label="Itens" value={preview.items} />
            </Section>
            <Body>Este backup substituirá todos os seus dados de compras, inclusive o histórico.</Body>
            <Body muted>Antes de restaurar, o Cestio salvará uma cópia dos dados atuais neste aparelho. Apenas a última cópia será mantida.</Body>
            {!!error && <ErrorMessage message={error} />}
            <View style={{ flexGrow: 1, justifyContent: 'flex-end', gap: Spacing.three }}>
              <ActionButton label="Substituir dados" onPress={confirm} busy={busy} />
              <ActionButton secondary label="Cancelar" onPress={cancel} disabled={busy} />
            </View>
          </Screen>
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>}
  </Section>;
}

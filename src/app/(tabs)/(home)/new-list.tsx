import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { ActionButton, Body, ErrorMessage, Field, Heading, Screen } from '@/components/shopping-ui';
import { createList, editList, getList } from '@/features/shopping/repository';

export default function NewListScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const db = useSQLiteContext();
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    void getList(db, id).then((list) => {
      setName(list.name);
      setDescription(list.description ?? '');
    }).catch((cause) => setError(cause.message));
  }, [db, id]);

  async function save() {
    setBusy(true);
    setError('');
    try {
      if (id) {
        await editList(db, id, name, description);
        router.back();
      } else {
        const created = await createList(db, name, description);
        router.replace({ pathname: '/list/[id]', params: { id: created } });
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível salvar a lista.');
    } finally { setBusy(false); }
  }

  return <Screen>
    <Stack.Screen options={{ title: id ? 'Editar lista' : 'Nova lista' }} />
    <Heading>{id ? 'Atualize sua lista' : 'Comece uma lista'}</Heading>
    <Body muted>Escolha um nome fácil de reconhecer durante a compra.</Body>
    <Field label="Nome da lista" value={name} onChangeText={setName} placeholder="Ex.: Mercado da semana" testID="list-name" />
    <Field label="Observações (opcional)" value={description} onChangeText={setDescription} multiline />
    {error ? <ErrorMessage message={error} /> : null}
    <ActionButton label={id ? 'Salvar lista' : 'Criar lista'} testID="save-list" onPress={() => void save()} busy={busy} />
  </Screen>;
}

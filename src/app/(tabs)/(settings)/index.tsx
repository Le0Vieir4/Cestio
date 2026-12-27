import { useState } from 'react';

import { BackupControls } from '@/components/backup-controls';
import { Onboarding } from '@/components/onboarding';
import { ActionRow } from '@/components/shopping-details';
import { Heading, Screen, Section } from '@/components/shopping-ui';

export default function SettingsScreen() {
  const [showIntro, setShowIntro] = useState(false);
  return <Screen>
    <Heading>Seus dados</Heading>
    <BackupControls />
    <Heading>Aparência</Heading>
    <Section><ActionRow icon="contrast" label="Tema do sistema"
      hint="O Cestio acompanha a aparência clara ou escura do aparelho." /></Section>
    <Heading>Ajuda</Heading>
    <Section><ActionRow icon="help_outline" label="Como usar o Cestio"
      hint="Reveja os primeiros passos para organizar suas compras." onPress={() => setShowIntro(true)} /></Section>
    {showIntro && <Onboarding replay onClose={() => setShowIntro(false)} />}
  </Screen>;
}

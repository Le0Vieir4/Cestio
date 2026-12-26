import { useState } from 'react';

import { BackupControls } from '@/components/backup-controls';
import { Onboarding } from '@/components/onboarding';
import { ActionButton, Body, Heading, Screen, Section } from '@/components/shopping-ui';

export default function SettingsScreen() {
  const [showIntro, setShowIntro] = useState(false);
  return <Screen>
    <Heading>Seus dados</Heading>
    <BackupControls />
    <Heading>Aparência</Heading>
    <Section><Body>O aplicativo acompanha o tema claro ou escuro do sistema.</Body></Section>
    <ActionButton secondary label="Como usar o Cestio" onPress={() => setShowIntro(true)} />
    {showIntro && <Onboarding replay onClose={() => setShowIntro(false)} />}
  </Screen>;
}

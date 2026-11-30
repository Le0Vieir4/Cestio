import { Body, Heading, Screen, Section } from '@/components/shopping-ui';

export default function SettingsScreen() {
  return <Screen>
    <Heading>Seus dados</Heading>
    <Section>
      <Body>As listas e compras ficam neste aparelho e funcionam sem internet.</Body>
      <Body muted>Backup manual ainda não está disponível neste protótipo. Desinstalar o aplicativo pode apagar os dados locais.</Body>
    </Section>
    <Heading>Aparência</Heading>
    <Section><Body>O aplicativo acompanha o tema claro ou escuro do sistema.</Body></Section>
  </Screen>;
}

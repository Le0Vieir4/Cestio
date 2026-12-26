import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { Stack } from 'expo-router/stack';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { AndroidExitGuard } from '@/components/android-exit-guard';
import { Onboarding } from '@/components/onboarding';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { migrateDatabase } from '@/db/migrations';
import { needsOnboarding } from '@/db/onboarding';

function DatabaseStatus({ failed, onRetry }: { failed?: boolean; onRetry?: () => void }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.four,
      padding: Spacing.six, backgroundColor: colors.canvas }}>
      {failed ? (
        <>
          <Text accessibilityRole="header" style={{ ...Typography.sectionHeading, color: colors.textPrimary }}>
            Não foi possível abrir seus dados
          </Text>
          <Text style={{ ...Typography.body, color: colors.textSecondary, textAlign: 'center' }}>
            Seus registros não foram alterados. Tente novamente.
          </Text>
          <Pressable accessibilityRole="button" onPress={onRetry}
            style={{ minHeight: 52, minWidth: 140, justifyContent: 'center', alignItems: 'center',
              paddingHorizontal: Spacing.six, borderRadius: 12, backgroundColor: colors.actionPrimary }}>
            <Text style={{ ...Typography.body, color: colors.onActionPrimary }}>Tentar novamente</Text>
          </Pressable>
        </>
      ) : (
        <>
          <ActivityIndicator color={colors.actionPrimary} accessibilityLabel="Abrindo seus dados" />
          <Text style={{ ...Typography.body, color: colors.textSecondary }}>Abrindo seus dados…</Text>
        </>
      )}
    </View>
  );
}

function DatabaseContent({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}

export default function RootLayout() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'dark' ? 'dark' : 'light'];
  const baseTheme = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const [databaseError, setDatabaseError] = useState(false);
  const [databaseReady, setDatabaseReady] = useState(false);
  const [databaseAttempt, setDatabaseAttempt] = useState(0);
  const [showIntro, setShowIntro] = useState(false);
  const initialize = useCallback(async (db: SQLiteDatabase) => {
    await migrateDatabase(db);
    setShowIntro(await needsOnboarding(db));
  }, []);
  const onDatabaseReady = useCallback(() => setDatabaseReady(true), []);

  const theme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.actionPrimary,
      background: colors.canvas,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.borderSubtle,
    },
  };

  return (
    <ThemeProvider value={theme}>
      <AndroidExitGuard />
      {databaseError ? (
        <DatabaseStatus failed onRetry={() => {
          setDatabaseError(false);
          setDatabaseReady(false);
          setDatabaseAttempt((attempt) => attempt + 1);
        }} />
      ) : (
        <View style={{ flex: 1 }}>
          <SQLiteProvider key={databaseAttempt} databaseName="cestio.db"
            onInit={initialize} onError={() => setDatabaseError(true)}>
            <DatabaseContent onReady={onDatabaseReady} />
            {showIntro && <Onboarding onClose={() => setShowIntro(false)} />}
          </SQLiteProvider>
          {!databaseReady && <View style={StyleSheet.absoluteFill}><DatabaseStatus /></View>}
        </View>
      )}
    </ThemeProvider>
  );
}

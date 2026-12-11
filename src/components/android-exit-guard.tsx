import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Alert, BackHandler, Platform } from 'react-native';

export function AndroidExitGuard() {
  const dialogOpen = useRef(false);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (router.canGoBack()) return false;
      if (dialogOpen.current) return true;

      dialogOpen.current = true;
      Alert.alert('Sair do Cestio?', 'Deseja fechar o aplicativo?', [
        { text: 'Cancelar', style: 'cancel', onPress: () => { dialogOpen.current = false; } },
        { text: 'Sair', onPress: () => {
          dialogOpen.current = false;
          BackHandler.exitApp();
        } },
      ], { cancelable: true, onDismiss: () => { dialogOpen.current = false; } });
      return true;
    });

    return () => subscription.remove();
  }, []);

  return null;
}

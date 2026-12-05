import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { AppState as RNAppState } from 'react-native';

import { useApp } from '@/store/AppContext';

/** Conta 1 minuto de estudo a cada 60 s com a tela em foco e o app aberto. */
export function useStudyTimer() {
  const { actions } = useApp();
  useFocusEffect(
    useCallback(() => {
      const id = setInterval(() => {
        if (RNAppState.currentState === 'active') actions.addMinutes(1);
      }, 60000);
      return () => clearInterval(id);
    }, [actions]),
  );
}

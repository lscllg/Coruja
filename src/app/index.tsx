// Abertura: logotipo, mascote e animação curta. Depois encaminha para a etapa certa.
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';

import { Owl } from '@/components/Owl';
import { useApp } from '@/store/AppContext';
import { colors, fonts, gradients } from '@/theme';

export default function Splash() {
  const { state } = useApp();
  const fade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 600, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    const t = setTimeout(() => {
      if (!state.onboarded) router.replace('/onboarding');
      else if (!state.user) router.replace('/auth');
      else if (!state.setup) router.replace('/setup');
      else router.replace('/(tabs)');
    }, 1100);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scale = fade.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] });

  return (
    <LinearGradient colors={gradients.splash} style={s.wrap}>
      <Animated.View style={{ alignItems: 'center', opacity: fade, transform: [{ scale }] }}>
        <Owl size={132} mood="neutra" />
        <Text style={s.logo}>Coruja</Text>
        <Text style={s.tag}>estude para entender</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  logo: { fontFamily: fonts.bold, fontSize: 34, color: colors.text, marginTop: 18, letterSpacing: 0.5 },
  tag: { fontFamily: fonts.regular, fontSize: 14, color: colors.textMuted, marginTop: 4 },
});

// Mascote: a coruja tutora. Desenho vetorial original, com expressões
// (neutra, pensando, explicando, comemorando, incentivando).

import { useEffect, useRef } from 'react';
import { Animated, Easing, View, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';

export type OwlMood = 'neutra' | 'pensando' | 'explicando' | 'comemorando' | 'incentivando';

interface Props {
  size?: number;
  mood?: OwlMood;
  animated?: boolean;
  style?: ViewStyle;
}

export function Owl({ size = 96, mood = 'neutra', animated = false, style }: Props) {
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animated) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animated, bob]);

  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -3] });

  const pupil = {
    neutra: { dx: 0, dy: 1 },
    pensando: { dx: 3, dy: -4 },
    explicando: { dx: -3, dy: 1 },
    comemorando: { dx: 0, dy: 0 },
    incentivando: { dx: 0, dy: 2 },
  }[mood];

  const leftWingRot = mood === 'comemorando' ? -55 : 0;
  const rightWingRot = mood === 'comemorando' || mood === 'explicando' ? 55 : 0;

  return (
    <Animated.View style={[{ width: size, height: size, transform: [{ translateY }] }, style]}>
      <Svg width={size} height={size} viewBox="0 0 120 120">
        <Defs>
          <LinearGradient id="owlBody" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#8A5BE6" />
            <Stop offset="1" stopColor="#4E2A92" />
          </LinearGradient>
          <LinearGradient id="owlWing" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#6A3CC4" />
            <Stop offset="1" stopColor="#3B1F70" />
          </LinearGradient>
        </Defs>

        {/* asas */}
        <G transform={`rotate(${leftWingRot} 30 70)`}>
          <Ellipse cx="24" cy="82" rx="10" ry="22" fill="url(#owlWing)" />
        </G>
        <G transform={`rotate(${rightWingRot} 90 70)`}>
          <Ellipse cx="96" cy="82" rx="10" ry="22" fill="url(#owlWing)" />
        </G>

        {/* tufos das orelhas */}
        <Path d="M30 40 L24 14 L50 32 Z" fill="#5B32A8" />
        <Path d="M90 40 L96 14 L70 32 Z" fill="#5B32A8" />

        {/* corpo */}
        <Ellipse cx="60" cy="70" rx="38" ry="42" fill="url(#owlBody)" />

        {/* barriga com penas */}
        <Ellipse cx="60" cy="90" rx="22" ry="18" fill="#B78AFF" opacity={0.28} />
        <Path d="M50 86 q4 4 8 0 M62 86 q4 4 8 0 M56 95 q4 4 8 0" stroke="#F7F2FA" strokeOpacity={0.45} strokeWidth={1.6} fill="none" strokeLinecap="round" />

        {/* disco facial */}
        <Path d="M60 44 C40 34 22 46 26 62 C29 74 46 76 60 68 C74 76 91 74 94 62 C98 46 80 34 60 44 Z" fill="#2A1640" opacity={0.55} />

        {/* olhos */}
        {mood === 'comemorando' ? (
          <G>
            <Circle cx="44" cy="58" r="15" fill="#F7F2FA" />
            <Circle cx="76" cy="58" r="15" fill="#F7F2FA" />
            <Path d="M36 61 Q44 51 52 61" stroke="#160D1C" strokeWidth={3.5} fill="none" strokeLinecap="round" />
            <Path d="M68 61 Q76 51 84 61" stroke="#160D1C" strokeWidth={3.5} fill="none" strokeLinecap="round" />
          </G>
        ) : (
          <G>
            <Circle cx="44" cy="58" r="15" fill="#F7F2FA" stroke="#B78AFF" strokeWidth={2} />
            <Circle cx="76" cy="58" r="15" fill="#F7F2FA" stroke="#B78AFF" strokeWidth={2} />
            <Circle cx={44 + pupil.dx} cy={58 + pupil.dy} r="7.5" fill="#160D1C" />
            <Circle cx={76 + pupil.dx} cy={58 + pupil.dy} r="7.5" fill="#160D1C" />
            <Circle cx={46.5 + pupil.dx} cy={55 + pupil.dy} r="2.4" fill="#FFFFFF" />
            <Circle cx={78.5 + pupil.dx} cy={55 + pupil.dy} r="2.4" fill="#FFFFFF" />
            {mood === 'incentivando' && (
              <G>
                <Path d="M29 52 Q44 42 59 52 L59 45 L29 45 Z" fill="#5B32A8" />
                <Path d="M61 52 Q76 42 91 52 L91 45 L61 45 Z" fill="#5B32A8" />
              </G>
            )}
            {mood === 'pensando' && (
              <G>
                <Path d="M32 40 L54 44" stroke="#2A1640" strokeWidth={3} strokeLinecap="round" />
                <Path d="M66 42 L88 38" stroke="#2A1640" strokeWidth={3} strokeLinecap="round" />
              </G>
            )}
          </G>
        )}

        {/* bico */}
        <Path d="M60 66 L54 72 L60 80 L66 72 Z" fill="#F2C66D" />

        {/* bochechas */}
        {(mood === 'comemorando' || mood === 'incentivando') && (
          <G>
            <Ellipse cx="32" cy="74" rx="5" ry="3" fill="#F07896" opacity={0.55} />
            <Ellipse cx="88" cy="74" rx="5" ry="3" fill="#F07896" opacity={0.55} />
          </G>
        )}

        {/* pés */}
        <Path d="M48 110 l-3 5 M52 110 v6 M56 110 l3 5 M64 110 l-3 5 M68 110 v6 M72 110 l3 5" stroke="#F2C66D" strokeWidth={2.4} strokeLinecap="round" />

        {/* extras por expressão */}
        {mood === 'pensando' && (
          <G>
            <Circle cx="104" cy="22" r="3" fill="#B78AFF" />
            <Circle cx="112" cy="12" r="4.5" fill="#B78AFF" opacity={0.8} />
          </G>
        )}
        {mood === 'comemorando' && (
          <G fill="#F2C66D">
            <Path d="M12 20 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" />
            <Path d="M104 30 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 z" />
            <Path d="M100 6 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z" fill="#F07896" />
          </G>
        )}
      </Svg>
    </Animated.View>
  );
}

/** Coruja com uma fala ao lado — usada em feedbacks e estados vazios. */
export function OwlSays({ mood, children, size = 56 }: { mood?: OwlMood; children: React.ReactNode; size?: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
      <Owl size={size} mood={mood} />
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}

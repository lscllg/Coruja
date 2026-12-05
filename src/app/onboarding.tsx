import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View, type ListViewToken } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Owl, type OwlMood } from '@/components/Owl';
import { Button, IconCircle, type IconName } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { colors, fonts, radius, space, type } from '@/theme';

const slides: { mood: OwlMood; title: string; text: string; points: { icon: IconName; text: string }[] }[] = [
  {
    mood: 'neutra',
    title: 'Entender de verdade',
    text: 'O Coruja reúne aulas, exercícios e acompanhamento para você compreender o conteúdo — não só decorar fórmulas.',
    points: [
      { icon: 'calculator-outline', text: 'Cálculo, Álgebra Linear e Geometria' },
      { icon: 'code-slash-outline', text: 'Python e programação aplicada' },
      { icon: 'flash-outline', text: 'Eletrônica, comandos e CLP' },
    ],
  },
  {
    mood: 'explicando',
    title: 'Duas camadas de explicação',
    text: 'Alterne entre o modo Didático, o Técnico ou os dois juntos. Eu, a coruja, explico cada trecho do jeito que você precisar.',
    points: [
      { icon: 'chatbubble-ellipses-outline', text: 'Pergunte sobre o trecho que está lendo' },
      { icon: 'swap-horizontal-outline', text: 'Troque o modo sem perder o progresso' },
      { icon: 'help-circle-outline', text: 'Peça uma pergunta em vez da resposta' },
    ],
  },
  {
    mood: 'comemorando',
    title: 'Pratique e veja sua evolução',
    text: 'Exercícios graduais com correção explicada, caderno de erros e domínio medido pelo que você acerta.',
    points: [
      { icon: 'create-outline', text: 'Dicas liberadas aos poucos' },
      { icon: 'bookmark-outline', text: 'Erros guardados para revisar' },
      { icon: 'stats-chart-outline', text: 'Progresso por assunto' },
    ],
  },
];

export default function Onboarding() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { actions } = useApp();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList<(typeof slides)[number]>>(null);

  const onViewable = useRef(({ viewableItems }: { viewableItems: ListViewToken[] }) => {
    if (viewableItems[0]?.index != null) setIndex(viewableItems[0].index);
  }).current;

  const finish = () => {
    actions.completeOnboarding();
    router.replace('/auth');
  };

  const next = () => {
    if (index < slides.length - 1) list.current?.scrollToIndex({ index: index + 1 });
    else finish();
  };

  return (
    <View style={[s.wrap, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg }]}>
      <View style={{ alignItems: 'flex-end', paddingHorizontal: space.lg }}>
        <Button label="Pular" variant="ghost" compact onPress={finish} />
      </View>
      <FlatList
        ref={list}
        data={slides}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(i) => i.title}
        onViewableItemsChanged={onViewable}
        viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={{ width, paddingHorizontal: space.xl, justifyContent: 'center', gap: space.lg }}>
            <View style={{ alignItems: 'center', marginBottom: space.md }}>
              <Owl size={150} mood={item.mood} animated />
            </View>
            <Text style={[type.display, { textAlign: 'center' }]}>{item.title}</Text>
            <Text style={[type.bodyMuted, { textAlign: 'center' }]}>{item.text}</Text>
            <View style={s.points}>
              {item.points.map((p) => (
                <View key={p.text} style={s.point}>
                  <IconCircle icon={p.icon} size={34} />
                  <Text style={[type.body, { flex: 1, fontSize: 15 }]}>{p.text}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
      />
      <View style={{ paddingHorizontal: space.lg, gap: space.lg }}>
        <View style={s.dots}>
          {slides.map((_, i) => (
            <View key={i} style={[s.dot, i === index && s.dotOn]} />
          ))}
        </View>
        <Button label={index === slides.length - 1 ? 'Começar' : 'Continuar'} icon={index === slides.length - 1 ? 'arrow-forward' : undefined} onPress={next} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg },
  points: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, gap: space.md, borderWidth: 1, borderColor: colors.border },
  point: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.elevated },
  dotOn: { width: 24, backgroundColor: colors.accent },
  skip: { fontFamily: fonts.medium },
});

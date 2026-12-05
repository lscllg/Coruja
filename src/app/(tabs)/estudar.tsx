// Estudar: ação central para iniciar sessão, exercício ou foco (seção 7.6).
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { Owl } from '@/components/Owl';
import { Button, Card, Chip, IconCircle, ProgressRing, Screen, type IconName } from '@/components/ui';
import { getDiscipline, getTopic, topics } from '@/data/catalog';
import { recommendations, topicMastery } from '@/lib/progress';
import { useApp } from '@/store/AppContext';
import { colors, space, type } from '@/theme';

export default function Estudar() {
  const { state } = useApp();
  const last = getTopic(state.lastTopicId);
  const rec = recommendations(state, 1)[0]?.topic;
  const practice =
    topics.find((t) => {
      const st = topicMastery(state, t).status;
      return st === 'revisar' || st === 'praticando';
    }) ?? rec ?? topics[0];
  const openErrors = state.errorBook.filter((e) => !e.resolved).length;

  return (
    <Screen>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={type.display} accessibilityRole="header">Estudar</Text>
          <Text style={type.bodyMuted}>Escolha como quer usar este momento.</Text>
        </View>
        <Owl size={70} mood="incentivando" />
      </View>

      {last && (
        <Option icon="play-outline" title="Continuar aula" text={`${last.title} · ${getDiscipline(last.disciplineId)?.title}`} onPress={() => router.push(`/aula/${last.id}`)} />
      )}
      {rec && rec.id !== last?.id && <Option icon="book-outline" title="Próxima aula recomendada" text={rec.title} onPress={() => router.push(`/aula/${rec.id}`)} />}
      <Option icon="create-outline" title="Praticar exercícios" text={`${practice.title} · ${practice.exercises.length} questões`} onPress={() => router.push(`/exercicios/${practice.id}`)} />
      <Option icon="bookmark-outline" title="Revisar erros" text={openErrors ? `${openErrors} ${openErrors === 1 ? 'questão' : 'questões'} para refazer` : 'Nenhum erro em aberto'} onPress={() => router.push('/revisao')} />
      <Option icon="chatbubble-ellipses-outline" title="Tirar dúvida com a coruja" text="Pergunte, peça um exemplo ou uma pergunta socrática" onPress={() => router.push(last ? { pathname: '/tutora', params: { topicId: last.id } } : '/tutora')} />

      <FocusTimer />
    </Screen>
  );
}

function Option({ icon, title, text, onPress }: { icon: IconName; title: string; text: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} accessibilityLabel={title}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <IconCircle icon={icon} size={44} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={type.subtitle}>{title}</Text>
          <Text style={type.caption} numberOfLines={1}>{text}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </View>
    </Card>
  );
}

function FocusTimer() {
  const { actions } = useApp();
  const [length, setLength] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const counted = useRef(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  // Registra cada minuto completo de foco no progresso.
  useEffect(() => {
    const elapsedMin = Math.floor((length * 60 - left) / 60);
    if (elapsedMin > counted.current) {
      actions.addMinutes(elapsedMin - counted.current);
      counted.current = elapsedMin;
    }
    if (left === 0 && running) {
      setRunning(false);
      actions.logActivity({ type: 'foco', label: `Concluiu ${length} min de foco` });
    }
  }, [left]); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = (m = length) => {
    setRunning(false);
    setLength(m);
    setLeft(m * 60);
    counted.current = 0;
  };

  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');

  return (
    <Card elevated>
      <Text style={type.subtitle}>Sessão de foco</Text>
      <Text style={type.bodyMuted}>Um bloco de estudo sem distrações. Os minutos entram na sua meta do dia.</Text>
      <View style={{ alignItems: 'center', marginVertical: space.md }}>
        <ProgressRing value={1 - left / (length * 60)} size={150} stroke={10}>
          <Text style={[type.display, { fontSize: 34 }]} accessibilityLabel={`${mm} minutos e ${ss} segundos`}>
            {mm}:{ss}
          </Text>
          <Text style={type.caption}>{left === 0 ? 'Concluído!' : running ? 'Focando' : 'Pronto'}</Text>
        </ProgressRing>
      </View>
      <View style={{ flexDirection: 'row', gap: space.sm, justifyContent: 'center' }}>
        {[15, 25, 45].map((m) => (
          <Chip key={m} label={`${m} min`} selected={length === m} onPress={() => reset(m)} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: space.sm, marginTop: space.sm }}>
        <Button label={running ? 'Pausar' : left === 0 ? 'Recomeçar' : 'Iniciar'} icon={running ? 'pause' : 'play'} onPress={() => (left === 0 ? (reset(), setRunning(true)) : setRunning(!running))} style={{ flex: 2 }} />
        <Button label="Zerar" variant="secondary" onPress={() => reset()} style={{ flex: 1 }} />
      </View>
    </Card>
  );
}

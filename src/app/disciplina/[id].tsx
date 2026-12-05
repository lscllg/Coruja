// Página da disciplina (seção 4.7).
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { Owl } from '@/components/Owl';
import { Button, Card, MasteryBadge, ProgressBar, ProgressRing, Screen, TopBar } from '@/components/ui';
import { getDiscipline, getTopic, topicsOf } from '@/data/catalog';
import { disciplineProgress, lessonProgress, topicMastery } from '@/lib/progress';
import { useApp } from '@/store/AppContext';
import { colors, space, type } from '@/theme';

export default function DisciplinaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useApp();
  const d = getDiscipline(id);

  if (!d) {
    return (
      <Screen>
        <TopBar title="Disciplina" />
        <Text style={type.bodyMuted}>Disciplina não encontrada.</Text>
      </Screen>
    );
  }

  const ts = topicsOf(d.id);
  const progress = disciplineProgress(state, d.id);
  const next = ts.find((t) => topicMastery(state, t).status !== 'dominado') ?? ts[0];

  return (
    <Screen>
      <TopBar title={d.title} subtitle="Disciplina" />
      <Card elevated>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <ProgressRing value={progress} size={72}>
            <Text style={[type.subtitle, { fontSize: 16 }]}>{Math.round(progress * 100)}%</Text>
          </ProgressRing>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyMuted}>{d.description}</Text>
          </View>
        </View>
        {d.available && next ? (
          <Button label={state.topicProgress[next.id] ? `Continuar: ${next.title}` : `Começar: ${next.title}`} icon="play" onPress={() => router.push(`/aula/${next.id}`)} />
        ) : null}
      </Card>

      {!d.available && (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <Owl size={60} mood="pensando" />
            <Text style={[type.bodyMuted, { flex: 1 }]}>
              Esta disciplina já está no catálogo, mas as aulas ainda passam por validação pedagógica antes da publicação.
            </Text>
          </View>
        </Card>
      )}

      {d.modules.map((m, mi) => (
        <View key={m.id} style={{ gap: space.sm }}>
          <Text style={type.label}>Módulo {mi + 1} · {m.title}</Text>
          {m.topicIds.map((tid) => {
            const t = getTopic(tid)!;
            const mastery = topicMastery(state, t);
            const lp = lessonProgress(state, t.id);
            const prereqNames = t.prereqs.map((p) => getTopic(p)?.title).filter(Boolean);
            return (
              <Card key={t.id} onPress={() => router.push(`/aula/${t.id}`)} accessibilityLabel={t.title}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={type.subtitle}>{t.title}</Text>
                    <Text style={type.caption}>{t.level} · {t.minutes} min · {t.exercises.length} exercícios</Text>
                  </View>
                  <Ionicons name={state.topicProgress[t.id]?.completed ? 'checkmark-circle' : 'chevron-forward'} size={22} color={state.topicProgress[t.id]?.completed ? colors.success : colors.textMuted} />
                </View>
                {prereqNames.length ? <Text style={type.caption}>Pré-requisito: {prereqNames.join(', ')}</Text> : null}
                <ProgressBar value={lp} height={5} />
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                  <MasteryBadge status={mastery.status} />
                  {mastery.answered > 0 && <Text style={type.caption}>Domínio: {Math.round(mastery.score * 100)}%</Text>}
                </View>
              </Card>
            );
          })}
          {m.upcoming.map((title) => (
            <View key={title} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: 10, borderRadius: 14, borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed' }}>
              <Ionicons name="lock-closed-outline" size={16} color={colors.textMuted} />
              <Text style={[type.bodyMuted, { flex: 1, fontSize: 14 }]}>{title}</Text>
              <Text style={type.caption}>em breve</Text>
            </View>
          ))}
        </View>
      ))}

      {d.available && (
        <Card>
          <Text style={type.subtitle}>Exercícios da disciplina</Text>
          <Text style={type.bodyMuted}>Pratique tópico a tópico. O domínio só é marcado com base no seu desempenho.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {ts.map((t) => (
              <Button key={t.id} compact variant="secondary" label={t.title.split(':')[0]} onPress={() => router.push(`/exercicios/${t.id}`)} />
            ))}
          </View>
        </Card>
      )}
    </Screen>
  );
}

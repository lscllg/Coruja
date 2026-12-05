// Estatísticas / Desempenho, histórico e conquistas (seções 4.15 e 4.17).
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Card, IconCircle, MasteryBadge, ProgressBar, Screen, Segmented, SectionTitle, type IconName } from '@/components/ui';
import { getDiscipline, getTopic, topics } from '@/data/catalog';
import { dayKey, lastNDays, relativeTime, streakFrom, weekdayLetter } from '@/lib/dates';
import { accuracyByDiscipline, achievements, levelFromXp, topicMastery } from '@/lib/progress';
import { useApp } from '@/store/AppContext';
import { colors, fonts, space, type } from '@/theme';

type Tab = 'resumo' | 'assuntos' | 'historico';

export default function Progresso() {
  const { state } = useApp();
  const [tab, setTab] = useState<Tab>('resumo');
  const streak = streakFrom(state.studyDays);

  return (
    <Screen>
      <Text style={type.display} accessibilityRole="header">Progresso</Text>
      <Segmented<Tab>
        value={tab}
        onChange={setTab}
        options={[
          { value: 'resumo', label: 'Resumo' },
          { value: 'assuntos', label: 'Assuntos' },
          { value: 'historico', label: 'Histórico' },
        ]}
      />
      {tab === 'resumo' && <Resumo streak={streak} />}
      {tab === 'assuntos' && <Assuntos />}
      {tab === 'historico' && <Historico />}
    </Screen>
  );
}

function Resumo({ streak }: { streak: number }) {
  const { state } = useApp();
  const days14 = lastNDays(14);
  const thisWeek = days14.slice(7).reduce((a, d) => a + (state.minutesByDay[dayKey(d)] ?? 0), 0);
  const lastWeek = days14.slice(0, 7).reduce((a, d) => a + (state.minutesByDay[dayKey(d)] ?? 0), 0);
  const started = Object.keys(state.topicProgress).length;
  const completed = Object.values(state.topicProgress).filter((p) => p.completed).length;
  const attempts = Object.values(state.attempts);
  const correct = attempts.filter((a) => a.correct).length;
  const week = days14.slice(7);
  const max = Math.max(1, ...week.map((d) => state.minutesByDay[dayKey(d)] ?? 0));
  const { level } = levelFromXp(state.xp);
  const ach = achievements(state, streak);

  const diff = thisWeek - lastWeek;
  const comparison =
    lastWeek === 0 && thisWeek === 0 ? 'Sem estudo registrado nas últimas duas semanas.' : diff >= 0 ? `${diff} min a mais que na semana passada.` : `${-diff} min a menos que na semana passada — tudo bem, constância importa mais que volume.`;

  return (
    <View style={{ gap: space.lg }}>
      <Card>
        <Text style={type.label}>Tempo estudado nesta semana</Text>
        <Text style={type.display}>{thisWeek} min</Text>
        <Text style={type.caption}>{comparison}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 110, marginTop: space.sm }}>
          {week.map((d) => {
            const m = state.minutesByDay[dayKey(d)] ?? 0;
            return (
              <View key={dayKey(d)} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <Text style={[type.caption, { fontSize: 10 }]}>{m || ''}</Text>
                <View style={{ width: '70%', height: Math.max(4, (m / max) * 70), borderRadius: 6, backgroundColor: m ? colors.accent : colors.elevated }} />
                <Text style={type.caption}>{weekdayLetter(d)}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Stat icon="flame-outline" value={String(streak)} label="dias seguidos" />
        <Stat icon="trophy-outline" value={`Nv ${level}`} label={`${state.xp} XP`} />
      </View>
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Stat icon="book-outline" value={`${completed}/${started}`} label="aulas concluídas / iniciadas" />
        <Stat icon="checkmark-done-outline" value={attempts.length ? `${Math.round((correct / attempts.length) * 100)}%` : '—'} label={`acerto em ${attempts.length} questões`} />
      </View>

      <SectionTitle title="Taxa de acerto por disciplina" />
      <Card>
        {accuracyByDiscipline(state).map(({ discipline, total, rate }) => (
          <View key={discipline.id} style={{ gap: 6, paddingVertical: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[type.body, { fontSize: 15 }]}>{discipline.title}</Text>
              <Text style={type.label}>{rate === null ? 'sem dados' : `${Math.round(rate * 100)}% · ${total} questões`}</Text>
            </View>
            <ProgressBar value={rate ?? 0} height={6} />
          </View>
        ))}
      </Card>

      <SectionTitle title="Conquistas" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
        {ach.map((a) => (
          <Card key={a.id} style={{ width: '48%', opacity: a.unlocked ? 1 : 0.5 }} accessibilityLabel={`${a.title}: ${a.unlocked ? 'desbloqueada' : 'bloqueada'}`}>
            <IconCircle icon={(a.unlocked ? a.icon : 'lock-closed-outline') as IconName} size={36} tint={a.unlocked ? colors.warning : colors.textMuted} />
            <Text style={[type.subtitle, { fontSize: 15 }]}>{a.title}</Text>
            <Text style={type.caption}>{a.description}</Text>
          </Card>
        ))}
      </View>
      <Text style={type.caption}>As conquistas reconhecem esforço e compreensão. Perder uma sequência não tira nada do que você já conquistou.</Text>

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Card style={{ flex: 1 }} onPress={() => router.push('/revisao')} accessibilityLabel="Caderno de erros">
          <Ionicons name="bookmark-outline" size={22} color={colors.accent} />
          <Text style={type.subtitle}>Caderno de erros</Text>
        </Card>
        <Card style={{ flex: 1 }} onPress={() => router.push('/biblioteca')} accessibilityLabel="Biblioteca">
          <Ionicons name="albums-outline" size={22} color={colors.accent} />
          <Text style={type.subtitle}>Biblioteca</Text>
        </Card>
      </View>
    </View>
  );
}

function Stat({ icon, value, label }: { icon: IconName; value: string; label: string }) {
  return (
    <Card style={{ flex: 1 }}>
      <Ionicons name={icon} size={20} color={colors.accent} />
      <Text style={[type.title, { fontSize: 22 }]}>{value}</Text>
      <Text style={type.caption}>{label}</Text>
    </Card>
  );
}

function Assuntos() {
  const { state } = useApp();
  const rows = topics.map((t) => ({ t, m: topicMastery(state, t) }));
  const strong = rows.filter((r) => r.m.status === 'dominado');
  const weak = rows.filter((r) => r.m.status === 'revisar');
  return (
    <View style={{ gap: space.lg }}>
      <Card>
        <Text style={[type.label, { color: colors.success }]}>Pontos fortes</Text>
        <Text style={type.body}>{strong.length ? strong.map((r) => r.t.title).join(', ') : 'Ainda não há tópicos dominados — responda os exercícios para comprovar.'}</Text>
        <Text style={[type.label, { color: colors.feedback, marginTop: 8 }]}>Precisam de revisão</Text>
        <Text style={type.body}>{weak.length ? weak.map((r) => r.t.title).join(', ') : 'Nenhum por enquanto.'}</Text>
      </Card>
      {rows.map(({ t, m }) => (
        <Card key={t.id} onPress={() => router.push(`/aula/${t.id}`)} accessibilityLabel={t.title}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={type.subtitle}>{t.title}</Text>
              <Text style={type.caption}>{getDiscipline(t.disciplineId)?.title}</Text>
            </View>
            <Text style={[type.subtitle, { color: colors.accent }]}>{m.answered ? `${Math.round(m.score * 100)}%` : '—'}</Text>
          </View>
          <ProgressBar value={m.score} height={6} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <MasteryBadge status={m.status} />
            <Text style={type.caption}>{m.answered}/{m.total} questões</Text>
          </View>
        </Card>
      ))}
    </View>
  );
}

function Historico() {
  const { state } = useApp();
  if (!state.activity.length) return <Text style={type.bodyMuted}>Seu histórico aparece aqui conforme você estuda.</Text>;
  return (
    <Card>
      {state.activity.map((a, i) => (
        <View key={a.id} style={{ flexDirection: 'row', gap: space.md, paddingVertical: 10, borderTopWidth: i ? 1 : 0, borderTopColor: colors.border }}>
          <Ionicons name={icons[a.type]} size={18} color={colors.accent} style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Text style={[type.body, { fontSize: 14 }]}>{a.label}</Text>
            {a.topicId ? <Text style={type.caption}>{getDiscipline(getTopic(a.topicId)?.disciplineId)?.title}</Text> : null}
          </View>
          <Text style={[type.caption, { fontFamily: fonts.medium }]}>{relativeTime(a.at)}</Text>
        </View>
      ))}
    </Card>
  );
}

const icons: Record<string, IconName> = { aula: 'book-outline', exercicio: 'create-outline', tutora: 'chatbubble-outline', conclusao: 'checkmark-circle-outline', foco: 'timer-outline' };

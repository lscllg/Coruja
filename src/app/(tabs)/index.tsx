// Home / Painel inicial (seção 4.5).
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Owl, type OwlMood } from '@/components/Owl';
import { Card, IconCircle, MasteryBadge, ProgressBar, ProgressRing, Screen, SectionTitle, tap, type IconName } from '@/components/ui';
import { getDiscipline, getTopic } from '@/data/catalog';
import { greeting, lastNDays, relativeTime, streakFrom, weekdayLetter, dayKey } from '@/lib/dates';
import { lessonProgress, levelFromXp, recommendations, todayMinutes, topicMastery, XP_PER_LEVEL } from '@/lib/progress';
import { useApp } from '@/store/AppContext';
import { colors, fonts, radius, space, type } from '@/theme';

export default function Home() {
  const { state } = useApp();
  const first = state.user?.name?.split(' ')[0] ?? 'estudante';
  const today = todayMinutes(state);
  const goal = state.dailyGoalMinutes;
  const streak = streakFrom(state.studyDays);
  const openErrors = state.errorBook.filter((e) => !e.resolved).length;
  const last = getTopic(state.lastTopicId);
  const recs = recommendations(state, 3);
  const { level, into } = levelFromXp(state.xp);

  let mood: OwlMood = 'neutra';
  let message = 'Que tal começar pelo primeiro tópico recomendado?';
  if (today >= goal) {
    mood = 'comemorando';
    message = 'Meta de hoje cumprida. Uma revisão curta ajuda a fixar o que você viu.';
  } else if (openErrors > 0) {
    mood = 'incentivando';
    message = `${openErrors} ${openErrors === 1 ? 'questão espera' : 'questões esperam'} revisão no caderno de erros. Errar faz parte.`;
  } else if (state.activity.length) {
    mood = 'explicando';
    message = `Faltam ${goal - today} min para a meta de hoje.`;
  }

  const week = lastNDays(7);
  const maxWeek = Math.max(goal, ...week.map((d) => state.minutesByDay[dayKey(d)] ?? 0));

  return (
    <Screen>
      <View style={s.header}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={type.label}>{greeting()},</Text>
          <Text style={type.display}>{first}</Text>
          <Text style={[type.bodyMuted, { fontSize: 14 }]}>{message}</Text>
        </View>
        <Pressable onPress={() => router.push('/tutora')} accessibilityRole="button" accessibilityLabel="Conversar com a coruja">
          <Owl size={84} mood={mood} animated />
        </Pressable>
      </View>

      {last ? (
        <Card onPress={() => router.push(`/aula/${last.id}`)} elevated accessibilityLabel={`Continuar ${last.title}`}>
          <Text style={type.label}>Continuar de onde parou</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={type.subtitle}>{last.title}</Text>
              <Text style={type.caption}>{getDiscipline(last.disciplineId)?.title}</Text>
            </View>
            <Ionicons name="play-circle" size={40} color={colors.accent} />
          </View>
          <ProgressBar value={lessonProgress(state, last.id)} />
        </Card>
      ) : null}

      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Card style={{ flex: 1, alignItems: 'center' }}>
          <ProgressRing value={today / goal} size={78}>
            <Text style={[type.subtitle, { fontSize: 18 }]}>{today}</Text>
            <Text style={type.caption}>/{goal} min</Text>
          </ProgressRing>
          <Text style={type.label}>Meta do dia</Text>
        </Card>
        <View style={{ flex: 1, gap: space.md }}>
          <Card style={{ flex: 1, justifyContent: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="flame" size={22} color={colors.warning} />
              <Text style={[type.title, { fontSize: 20 }]}>{streak}</Text>
            </View>
            <Text style={type.caption}>{streak === 1 ? 'dia seguido' : 'dias seguidos'}</Text>
          </Card>
          <Card style={{ flex: 1, justifyContent: 'center', gap: 6 }}>
            <Text style={type.caption}>Nível {level} · {state.xp} XP</Text>
            <ProgressBar value={into / XP_PER_LEVEL} height={6} />
          </Card>
        </View>
      </View>

      <Card>
        <Text style={type.label}>Esta semana</Text>
        <View style={s.week}>
          {week.map((d) => {
            const m = state.minutesByDay[dayKey(d)] ?? 0;
            const isToday = dayKey(d) === dayKey();
            return (
              <View key={dayKey(d)} style={{ alignItems: 'center', gap: 6, flex: 1 }}>
                <View style={s.barTrack}>
                  <View style={[s.bar, { height: `${Math.max(4, (m / maxWeek) * 100)}%`, backgroundColor: m >= goal ? colors.success : m > 0 ? colors.accent : colors.elevated }]} />
                </View>
                <Text style={[type.caption, isToday && { color: colors.text, fontFamily: fonts.semibold }]}>{weekdayLetter(d)}</Text>
              </View>
            );
          })}
        </View>
      </Card>

      <View style={s.shortcuts}>
        <Shortcut icon="library-outline" label="Conteúdos" onPress={() => router.push('/(tabs)/conteudos')} />
        <Shortcut icon="create-outline" label="Exercícios" onPress={() => router.push('/(tabs)/estudar')} />
        <Shortcut icon="chatbubble-ellipses-outline" label="Coruja" onPress={() => router.push('/tutora')} />
        <Shortcut icon="bookmark-outline" label="Revisão" onPress={() => router.push('/revisao')} badge={openErrors} />
      </View>

      <SectionTitle title="Recomendado para você" action="Ver catálogo" onAction={() => router.push('/(tabs)/conteudos')} />
      <View style={{ gap: space.sm }}>
        {recs.map(({ topic, reason }) => (
          <Card key={topic.id} onPress={() => router.push(`/aula/${topic.id}`)} accessibilityLabel={topic.title}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <IconCircle icon={(getDiscipline(topic.disciplineId)?.icon ?? 'book-outline') as IconName} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={type.subtitle}>{topic.title}</Text>
                <Text style={type.caption}>
                  {getDiscipline(topic.disciplineId)?.title} · {topic.minutes} min · {reason}
                </Text>
              </View>
            </View>
            <MasteryBadge status={topicMastery(state, topic).status} />
          </Card>
        ))}
        {!recs.length && <Text style={type.bodyMuted}>Você dominou todos os tópicos disponíveis. Novas aulas chegam em breve.</Text>}
      </View>

      {state.activity.length ? (
        <>
          <SectionTitle title="Atividades recentes" />
          <Card>
            {state.activity.slice(0, 5).map((a, i) => (
              <View key={a.id} style={[s.activity, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
                <Ionicons name={activityIcon[a.type]} size={18} color={colors.accent} />
                <Text style={[type.body, { flex: 1, fontSize: 14 }]} numberOfLines={1}>{a.label}</Text>
                <Text style={type.caption}>{relativeTime(a.at)}</Text>
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}

const activityIcon: Record<string, IconName> = { aula: 'book-outline', exercicio: 'create-outline', tutora: 'chatbubble-outline', conclusao: 'checkmark-circle-outline', foco: 'timer-outline' };

function Shortcut({ icon, label, onPress, badge }: { icon: IconName; label: string; onPress: () => void; badge?: number }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [s.shortcut, pressed && { opacity: 0.8 }]}
    >
      <View>
        <IconCircle icon={icon} size={44} />
        {badge ? (
          <View style={s.badge}>
            <Text style={s.badgeText}>{badge}</Text>
          </View>
        ) : null}
      </View>
      <Text style={[type.caption, { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  week: { flexDirection: 'row', gap: 6, height: 96, alignItems: 'flex-end', marginTop: space.sm },
  barTrack: { width: 18, height: 70, justifyContent: 'flex-end', borderRadius: 9, backgroundColor: 'rgba(183,138,255,0.06)', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 9 },
  shortcuts: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.md, borderWidth: 1, borderColor: colors.border },
  shortcut: { alignItems: 'center', gap: 6, flex: 1, paddingVertical: 4 },
  activity: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 10 },
  badge: { position: 'absolute', top: -4, right: -6, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: colors.feedback, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeText: { fontFamily: fonts.bold, fontSize: 10, color: '#fff' },
});

// Explorar conteúdos + busca global (seções 4.6 e 5.7).
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Card, Chip, IconCircle, MasteryBadge, Pill, ProgressBar, Screen, SectionTitle, type IconName } from '@/components/ui';
import { areas, disciplines, getDiscipline, searchTopics, topics } from '@/data/catalog';
import type { Level, Topic } from '@/data/types';
import { disciplineProgress, topicMastery } from '@/lib/progress';
import { useApp } from '@/store/AppContext';
import { colors, fonts, radius, space, type } from '@/theme';

const durations = [
  { key: 'curta', label: 'Até 20 min', test: (m: number) => m <= 20 },
  { key: 'media', label: '20–30 min', test: (m: number) => m > 20 && m <= 30 },
  { key: 'longa', label: 'Mais de 30 min', test: (m: number) => m > 30 },
];

export default function Conteudos() {
  const { state } = useApp();
  const [query, setQuery] = useState('');
  const [area, setArea] = useState<string | null>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [duration, setDuration] = useState<string | null>(null);

  const filtering = !!query.trim() || !!level || !!duration;

  const results = useMemo(() => {
    let list: Topic[] = query.trim() ? searchTopics(query) : topics;
    if (area) list = list.filter((t) => getDiscipline(t.disciplineId)?.areaId === area);
    if (level) list = list.filter((t) => t.level === level);
    if (duration) list = list.filter((t) => durations.find((d) => d.key === duration)!.test(t.minutes));
    return list;
  }, [query, area, level, duration]);

  const exerciseResults = results.filter((t) => t.exercises.length);

  return (
    <Screen>
      <Text style={type.display} accessibilityRole="header">Conteúdos</Text>

      <View style={s.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar assunto, fórmula ou palavra-chave"
          placeholderTextColor="rgba(185,174,191,0.6)"
          style={s.searchInput}
          accessibilityLabel="Buscar conteúdos"
          returnKeyType="search"
        />
        {query ? <Ionicons name="close-circle" size={18} color={colors.textMuted} onPress={() => setQuery('')} accessibilityLabel="Limpar busca" /> : null}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        <Chip label="Todas as áreas" selected={!area} onPress={() => setArea(null)} />
        {areas.map((a) => (
          <Chip key={a.id} label={a.title.split(' e ')[0]} selected={area === a.id} onPress={() => setArea(area === a.id ? null : a.id)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        {(['básico', 'intermediário', 'avançado'] as Level[]).map((l) => (
          <Chip key={l} label={l[0].toUpperCase() + l.slice(1)} selected={level === l} onPress={() => setLevel(level === l ? null : l)} />
        ))}
        {durations.map((d) => (
          <Chip key={d.key} icon="time-outline" label={d.label} selected={duration === d.key} onPress={() => setDuration(duration === d.key ? null : d.key)} />
        ))}
      </ScrollView>

      {filtering ? (
        <View style={{ gap: space.lg }}>
          <SectionTitle title={`Aulas (${results.length})`} />
          <View style={{ gap: space.sm }}>
            {results.map((t) => (
              <TopicRow key={t.id} topic={t} />
            ))}
            {!results.length && <Text style={type.bodyMuted}>Nada encontrado. Tente outro termo, como "derivada", "matriz" ou "for".</Text>}
          </View>
          {exerciseResults.length > 0 && (
            <>
              <SectionTitle title="Exercícios" />
              <View style={{ gap: space.sm }}>
                {exerciseResults.map((t) => (
                  <Card key={t.id} onPress={() => router.push(`/exercicios/${t.id}`)} accessibilityLabel={`Exercícios de ${t.title}`}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                      <IconCircle icon="create-outline" size={36} />
                      <View style={{ flex: 1 }}>
                        <Text style={type.subtitle}>{t.title}</Text>
                        <Text style={type.caption}>{t.exercises.length} questões</Text>
                      </View>
                    </View>
                  </Card>
                ))}
              </View>
            </>
          )}
          <SectionTitle title="Ferramentas" />
          <Text style={type.bodyMuted}>O laboratório (calculadoras, plotador e simuladores) chega em uma próxima versão.</Text>
        </View>
      ) : (
        <View style={{ gap: space.xl }}>
          <Card elevated onPress={() => router.push('/disciplina/calculo')} accessibilityLabel="Trilha sugerida">
            <Pill text="Trilha sugerida" icon="sparkles-outline" tone="accent" />
            <Text style={type.subtitle}>Base para engenharia</Text>
            <Text style={type.bodyMuted}>Limites → Derivadas → Vetores → Matrizes → Sistemas lineares → Python. Cada passo prepara o próximo.</Text>
          </Card>
          {areas
            .filter((a) => !area || a.id === area)
            .map((a) => {
              const ds = disciplines.filter((d) => d.areaId === a.id);
              return (
                <View key={a.id} style={{ gap: space.sm }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name={a.icon as IconName} size={18} color={colors.accent} />
                    <Text style={type.subtitle}>{a.title}</Text>
                  </View>
                  {ds.map((d) => {
                    const p = disciplineProgress(state, d.id);
                    const started = d.available && topics.some((t) => t.disciplineId === d.id && state.topicProgress[t.id]);
                    const count = d.modules.reduce((acc, m) => acc + m.topicIds.length + m.upcoming.length, 0);
                    return (
                      <Card key={d.id} onPress={() => router.push(`/disciplina/${d.id}`)} style={!d.available && { opacity: 0.7 }} accessibilityLabel={d.title}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                          <IconCircle icon={d.icon as IconName} />
                          <View style={{ flex: 1, gap: 2 }}>
                            <Text style={type.subtitle}>{d.title}</Text>
                            <Text style={type.caption}>{d.short} · {count} tópicos</Text>
                          </View>
                          {d.available ? (
                            <Pill text={p >= 0.99 ? 'Concluída' : started ? 'Iniciada' : 'Disponível'} tone={p >= 0.99 ? 'success' : started ? 'accent' : 'muted'} />
                          ) : (
                            <Pill text="Em breve" icon="lock-closed-outline" />
                          )}
                        </View>
                        {d.available && <ProgressBar value={p} height={6} />}
                      </Card>
                    );
                  })}
                </View>
              );
            })}
        </View>
      )}
    </Screen>
  );
}

function TopicRow({ topic }: { topic: Topic }) {
  const { state } = useApp();
  return (
    <Card onPress={() => router.push(`/aula/${topic.id}`)} accessibilityLabel={topic.title}>
      <Text style={type.subtitle}>{topic.title}</Text>
      <Text style={type.caption}>
        {getDiscipline(topic.disciplineId)?.title} · {topic.level} · {topic.minutes} min
      </Text>
      <MasteryBadge status={topicMastery(state, topic).status} />
    </Card>
  );
}

const s = StyleSheet.create({
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, minHeight: 48 },
  searchInput: { flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: 15, paddingVertical: 12 },
});

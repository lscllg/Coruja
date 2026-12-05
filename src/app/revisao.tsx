// Revisão / Caderno de erros (seção 4.16).
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Owl } from '@/components/Owl';
import { Button, Card, Chip, Pill, Screen, Segmented, SectionTitle, TopBar } from '@/components/ui';
import { disciplines, findExercise, getDiscipline, getTopic, topics } from '@/data/catalog';
import { relativeTime } from '@/lib/dates';
import { topicMastery } from '@/lib/progress';
import { useApp } from '@/store/AppContext';
import type { ErrorEntry } from '@/store/types';
import { colors, space, type } from '@/theme';

const DAY = 24 * 60 * 60 * 1000;

export default function Revisao() {
  const { state } = useApp();
  const [tab, setTab] = useState<'abertos' | 'resolvidos'>('abertos');
  const [disc, setDisc] = useState<string | null>(null);

  const byDisc = (e: ErrorEntry) => !disc || getTopic(e.topicId)?.disciplineId === disc;
  const open = state.errorBook.filter((e) => !e.resolved && byDisc(e));
  const resolved = state.errorBook.filter((e) => e.resolved && byDisc(e));
  const list = tab === 'abertos' ? open : resolved;

  // Revisão espaçada: erros abertos há mais de 1 dia e acertos recuperados há mais de 3 dias.
  const spaced = [
    ...state.errorBook.filter((e) => !e.resolved && Date.now() - e.at > DAY),
    ...state.errorBook.filter((e) => e.resolved && Date.now() - e.at > 3 * DAY),
  ].slice(0, 3);

  const toReview = topics.filter((t) => topicMastery(state, t).status === 'revisar');

  return (
    <Screen>
      <TopBar title="Caderno de erros" subtitle="Revisão" />

      {spaced.length > 0 && (
        <Card elevated>
          <Pill text="Revisão espaçada sugerida" icon="time-outline" tone="accent" />
          <Text style={type.bodyMuted}>Revisitar depois de um tempo ajuda a fixar. Refaça estas questões hoje:</Text>
          {spaced.map((e) => (
            <Button key={e.id} compact variant="secondary" label={findExercise(e.exerciseId)?.concept ?? 'Questão'} onPress={() => router.push({ pathname: '/exercicios/[id]', params: { id: e.topicId, q: e.exerciseId } })} />
          ))}
        </Card>
      )}

      {toReview.length > 0 && (
        <View style={{ gap: space.sm }}>
          <SectionTitle title="Conteúdos para revisar" />
          {toReview.map((t) => (
            <Card key={t.id} onPress={() => router.push(`/aula/${t.id}`)} accessibilityLabel={t.title}>
              <Text style={type.subtitle}>{t.title}</Text>
              <Text style={type.caption}>{getDiscipline(t.disciplineId)?.title} · revise a explicação e os erros comuns</Text>
            </Card>
          ))}
        </View>
      )}

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'abertos', label: `Em aberto (${open.length})` },
          { value: 'resolvidos', label: `Resolvidas (${resolved.length})` },
        ]}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        <Chip label="Todas" selected={!disc} onPress={() => setDisc(null)} />
        {disciplines.filter((d) => d.available).map((d) => (
          <Chip key={d.id} label={d.title} selected={disc === d.id} onPress={() => setDisc(disc === d.id ? null : d.id)} />
        ))}
      </ScrollView>

      {list.length === 0 ? (
        <View style={{ alignItems: 'center', gap: space.md, paddingVertical: space.xl }}>
          <Owl size={90} mood={tab === 'abertos' ? 'comemorando' : 'pensando'} />
          <Text style={[type.bodyMuted, { textAlign: 'center' }]}>
            {tab === 'abertos' ? 'Nenhum erro em aberto. Quando você errar uma questão, ela aparece aqui para revisar.' : 'As questões que você refizer e acertar aparecem aqui.'}
          </Text>
        </View>
      ) : (
        list.map((e) => {
          const ex = findExercise(e.exerciseId);
          const t = getTopic(e.topicId);
          if (!ex || !t) return null;
          const answer = ex.kind === 'choice' ? ex.options[Number(e.answer)] ?? e.answer : `${e.answer}${ex.unit ? ' ' + ex.unit : ''}`;
          return (
            <Card key={e.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={type.caption}>{getDiscipline(t.disciplineId)?.title} · {t.title}</Text>
                <Text style={type.caption}>{relativeTime(e.at)}</Text>
              </View>
              <Text style={type.body} numberOfLines={4}>{ex.prompt}</Text>
              <Text style={[type.label, { color: e.resolved ? colors.success : colors.feedback }]}>
                {e.resolved ? 'Resolvida depois de revisar' : `Sua resposta: ${answer}`}
              </Text>
              <Text style={type.caption}>Conceito: {ex.concept}</Text>
              <View style={{ flexDirection: 'row', gap: space.sm }}>
                <Button compact label="Refazer" icon="refresh" onPress={() => router.push({ pathname: '/exercicios/[id]', params: { id: t.id, q: ex.id } })} style={{ flex: 1 }} />
                <Button compact variant="secondary" label="Ver aula" onPress={() => router.push(`/aula/${t.id}`)} style={{ flex: 1 }} />
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}

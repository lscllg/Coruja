// Página do tópico / Aula (seções 3, 4.8 e 4.9).
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Blocks, FormulaCard } from '@/components/Blocks';
import { Owl } from '@/components/Owl';
import { Button, Card, Divider, IconButton, MasteryBadge, ProgressBar, Segmented, T, TopBar, tap } from '@/components/ui';
import { VisualView } from '@/components/Visuals';
import { getDiscipline, getTopic } from '@/data/catalog';
import type { ExplainMode, Topic } from '@/data/types';
import { LESSON_SECTIONS, lessonProgress, topicMastery } from '@/lib/progress';
import { useStudyTimer } from '@/lib/useStudyTimer';
import { useApp } from '@/store/AppContext';
import { colors, fonts, radius, space, type } from '@/theme';

const modeOptions: { value: ExplainMode; label: string }[] = [
  { value: 'didatico', label: 'Didático' },
  { value: 'tecnico', label: 'Técnico' },
  { value: 'integrado', label: 'Integrado' },
];

export default function Aula() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const topic = getTopic(id);
  const { state, actions } = useApp();
  const insets = useSafeAreaInsets();
  const [index, setIndex] = useState(() => state.topicProgress[id ?? '']?.lastSection ?? 0);
  const [panel, setPanel] = useState<'nota' | 'reportar' | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const chips = useRef<ScrollViewInstance>(null);

  useStudyTimer();

  useEffect(() => {
    if (topic) actions.openLesson(topic.id, topic.title);
  }, [topic?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!topic) return;
    actions.markSection(topic.id, LESSON_SECTIONS[index].key, index);
    scroll.current?.scrollTo({ y: 0, animated: false });
    chips.current?.scrollTo({ x: Math.max(0, index * 110 - 60), animated: true });
  }, [index, topic?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!topic) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, paddingTop: insets.top + 12, paddingHorizontal: 16 }}>
        <TopBar title="Aula" />
        <Text style={type.bodyMuted}>Aula não encontrada.</Text>
      </View>
    );
  }

  const discipline = getDiscipline(topic.disciplineId);
  const progress = state.topicProgress[topic.id];
  const fav = state.favorites.includes(topic.id);
  const isLast = index === LESSON_SECTIONS.length - 1;
  const section = LESSON_SECTIONS[index];

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + space.sm, paddingHorizontal: space.lg, gap: space.md, paddingBottom: space.sm }}>
        <TopBar
          title={topic.title}
          subtitle={discipline?.title}
          right={
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <IconButton icon={state.notes[topic.id] ? 'document-text' : 'document-text-outline'} label="Anotações" active={panel === 'nota'} onPress={() => setPanel(panel === 'nota' ? null : 'nota')} />
              <IconButton icon={fav ? 'heart' : 'heart-outline'} label={fav ? 'Remover dos favoritos' : 'Favoritar aula'} color={fav ? colors.feedback : undefined} onPress={() => actions.toggleFavorite(topic.id)} />
            </View>
          }
        />
        <ProgressBar value={lessonProgress(state, topic.id)} height={6} />
        <Segmented value={state.mode} onChange={actions.setMode} options={modeOptions} />
        <ScrollView ref={chips} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {LESSON_SECTIONS.map((sec, i) => {
            const seen = progress?.sectionsSeen.includes(sec.key);
            const on = i === index;
            return (
              <Pressable
                key={sec.key}
                onPress={() => {
                  tap();
                  setIndex(i);
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                style={[s.secChip, on && s.secChipOn]}
              >
                {seen && !on ? <Ionicons name="checkmark" size={12} color={colors.success} /> : null}
                <Text style={[s.secChipText, on && { color: colors.text }]}>{sec.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={{ padding: space.lg, gap: space.lg, paddingBottom: 140 }} keyboardShouldPersistTaps="handled">
        {panel === 'nota' && <NotePanel topicId={topic.id} />}
        <Text style={type.title} accessibilityRole="header">{section.label}</Text>
        <SectionBody key={section.key} topic={topic} sectionKey={section.key} onGoExercises={() => router.push(`/exercicios/${topic.id}`)} />

        <Divider />
        {panel === 'reportar' ? (
          <ReportPanel topicId={topic.id} section={section.label} onDone={() => setPanel(null)} />
        ) : (
          <Pressable onPress={() => setPanel('reportar')} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
            <Ionicons name="flag-outline" size={14} color={colors.textMuted} />
            <Text style={type.caption}>Encontrou um erro ou algo confuso? Avise a gente.</Text>
          </Pressable>
        )}
      </ScrollView>

      <View style={[s.bottom, { paddingBottom: insets.bottom + space.md }]}>
        <Pressable
          onPress={() => router.push({ pathname: '/tutora', params: { topicId: topic.id, trecho: section.label } })}
          accessibilityRole="button"
          accessibilityLabel="Perguntar à coruja sobre este trecho"
          style={({ pressed }) => [s.ask, pressed && { opacity: 0.85 }]}
        >
          <Owl size={30} mood="explicando" />
          <Text style={[type.label, { color: colors.text }]}>Perguntar à coruja sobre este trecho</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Button label="Anterior" variant="secondary" icon="chevron-back" disabled={index === 0} onPress={() => setIndex(index - 1)} style={{ flex: 1 }} />
          {isLast ? (
            <Button
              label={progress?.completed ? 'Aula concluída' : 'Concluir aula'}
              icon="checkmark"
              disabled={progress?.completed}
              onPress={() => actions.completeLesson(topic.id, topic.title)}
              style={{ flex: 1.4 }}
            />
          ) : (
            <Button label="Próximo" onPress={() => setIndex(index + 1)} style={{ flex: 1.4 }} />
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function SectionBody({ topic, sectionKey, onGoExercises }: { topic: Topic; sectionKey: string; onGoExercises: () => void }) {
  const { state, actions } = useApp();
  const scale = state.textScale;
  const [alt, setAlt] = useState<'didatico' | 'tecnico' | null>(null);
  const [revealed, setRevealed] = useState<number[]>([]);

  switch (sectionKey) {
    case 'visao':
      return (
        <View style={{ gap: space.lg }}>
          <Info icon="eye-outline" title="O que será estudado" text={topic.overview.what} />
          <Info icon="help-buoy-outline" title="Por que importa" text={topic.overview.why} />
          <Info icon="git-branch-outline" title="Pré-requisitos" text={topic.overview.prereqText} />
          {topic.prereqs.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {topic.prereqs.map((p) => {
                const pt = getTopic(p);
                return pt ? <Button key={p} compact variant="secondary" icon="return-down-back-outline" label={`Revisar ${pt.title}`} onPress={() => router.push(`/aula/${p}`)} /> : null;
              })}
            </View>
          )}
          <Text style={type.caption}>Nível {topic.level} · cerca de {topic.minutes} min</Text>
        </View>
      );
    case 'objetivos':
      return (
        <View style={{ gap: space.md }}>
          <T scale={scale} style={type.bodyMuted}>Ao final, você deverá conseguir:</T>
          {topic.objectives.map((o, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: space.md }}>
              <View style={s.num}>
                <Text style={s.numText}>{i + 1}</Text>
              </View>
              <T scale={scale} style={{ flex: 1 }}>{o}</T>
            </View>
          ))}
        </View>
      );
    case 'explicacao':
      if (state.mode === 'didatico') return <Blocks blocks={topic.didactic} topicId={topic.id} />;
      if (state.mode === 'tecnico') return <Blocks blocks={topic.technical} topicId={topic.id} />;
      return (
        <View style={{ gap: space.lg }}>
          <ModeTag label="Explicação didática" />
          <Blocks blocks={topic.didactic} topicId={topic.id} />
          <ModeTag label="Formulação técnica" />
          <Blocks blocks={topic.technical} topicId={topic.id} />
        </View>
      );
    case 'exemplo': {
      const e = topic.example;
      return (
        <View style={{ gap: space.lg }}>
          <Card elevated>
            <Text style={type.label}>Enunciado</Text>
            <T scale={scale}>{e.statement}</T>
          </Card>
          <View style={{ gap: 6 }}>
            <Text style={type.label}>Dados conhecidos</Text>
            {e.known.map((k) => (
              <Text key={k} style={[s.mono, { fontSize: 14 * scale }]}>• {k}</Text>
            ))}
            <Text style={[type.label, { marginTop: 6 }]}>O que queremos encontrar</Text>
            <T scale={scale}>{e.find}</T>
            <Text style={[type.label, { marginTop: 6 }]}>Princípio utilizado</Text>
            <T scale={scale}>{e.principle}</T>
          </View>
          <View style={{ gap: space.md }}>
            <Text style={type.label}>Resolução passo a passo</Text>
            {e.steps.map((st, i) => (
              <View key={i} style={s.step}>
                <View style={s.num}>
                  <Text style={s.numText}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={[s.mono, { fontSize: 14.5 * scale, lineHeight: 22 * scale }]}>{st.do}</Text>
                  <Text style={[type.bodyMuted, { fontSize: 14 * scale, lineHeight: 21 * scale }]}>Por quê: {st.why}</Text>
                </View>
              </View>
            ))}
          </View>
          <Card style={{ borderColor: colors.success + '66' }}>
            <Text style={[type.label, { color: colors.success }]}>Resultado</Text>
            <T scale={scale} style={{ fontFamily: fonts.semibold }}>{e.result}</T>
            <Text style={[type.label, { marginTop: 6 }]}>Checagem</Text>
            <T scale={scale} style={type.bodyMuted}>{e.check}</T>
          </Card>
          <View style={{ flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' }}>
            <Button compact variant={alt === 'didatico' ? 'primary' : 'secondary'} icon="sync-outline" label="Explicar de outro jeito" onPress={() => setAlt(alt === 'didatico' ? null : 'didatico')} />
            <Button compact variant={alt === 'tecnico' ? 'primary' : 'secondary'} icon="school-outline" label="Resolução mais técnica" onPress={() => setAlt(alt === 'tecnico' ? null : 'tecnico')} />
          </View>
          {alt && (
            <Card elevated>
              <Text style={type.label}>{alt === 'didatico' ? 'Outro jeito de ver' : 'Visão técnica'}</Text>
              <T scale={scale}>{alt === 'didatico' ? e.altDidactic : e.altTechnical}</T>
            </Card>
          )}
        </View>
      );
    }
    case 'visual':
      return topic.visual ? <VisualView visual={topic.visual} /> : <Text style={type.bodyMuted}>Este tópico não tem visualização.</Text>;
    case 'pratique': {
      const byLevel = [1, 2, 3].map((d) => topic.exercises.filter((x) => x.difficulty === d).length);
      return (
        <View style={{ gap: space.lg }}>
          <T scale={scale}>Hora de colocar em prática. As questões vão do básico ao avançado, com dicas liberadas só quando você pedir.</T>
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            {['Básico', 'Intermediário', 'Avançado'].map((l, i) => (
              <Card key={l} style={{ flex: 1, alignItems: 'center', padding: space.md }}>
                <Text style={type.title}>{byLevel[i]}</Text>
                <Text style={type.caption}>{l}</Text>
              </Card>
            ))}
          </View>
          <Button label="Praticar agora" icon="create-outline" onPress={onGoExercises} />
        </View>
      );
    }
    case 'erros':
      return (
        <View style={{ gap: space.md }}>
          {topic.mistakes.map((m, i) => (
            <Card key={i}>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <Ionicons name="close-circle" size={18} color={colors.feedback} style={{ marginTop: 3 }} />
                <T scale={scale} style={{ flex: 1, fontFamily: fonts.medium }}>{m.mistake}</T>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
                <Ionicons name="checkmark-circle" size={18} color={colors.success} style={{ marginTop: 3 }} />
                <T scale={scale} style={[type.bodyMuted, { flex: 1 }]}>{m.fix}</T>
              </View>
            </Card>
          ))}
        </View>
      );
    case 'resumo':
      return (
        <View style={{ gap: space.lg }}>
          <View style={{ gap: space.sm }}>
            {topic.summary.points.map((p, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                <Ionicons name="checkmark" size={18} color={colors.accent} style={{ marginTop: 3 }} />
                <T scale={scale} style={{ flex: 1 }}>{p}</T>
              </View>
            ))}
          </View>
          <Text style={type.label}>Fórmulas essenciais</Text>
          {topic.summary.formulas.map((f) => (
            <FormulaCard key={f} expr={f} topicId={topic.id} scale={scale} />
          ))}
          <Text style={type.label}>Perguntas rápidas</Text>
          {topic.summary.quick.map((q, i) => {
            const open = revealed.includes(i);
            return (
              <Card key={i} onPress={() => setRevealed(open ? revealed.filter((r) => r !== i) : [...revealed, i])} accessibilityLabel={q.q}>
                <T scale={scale} style={{ fontFamily: fonts.medium }}>{q.q}</T>
                {open ? <T scale={scale} style={{ color: colors.success }}>{q.a}</T> : <Text style={[type.caption, { color: colors.accent }]}>Toque para ver a resposta</Text>}
              </Card>
            );
          })}
        </View>
      );
    case 'dominio': {
      const m = topicMastery(state, topic);
      return (
        <View style={{ gap: space.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <Owl size={70} mood={m.status === 'dominado' ? 'comemorando' : m.status === 'revisar' ? 'incentivando' : 'pensando'} />
            <View style={{ flex: 1, gap: 6 }}>
              <MasteryBadge status={m.status} />
              <Text style={type.bodyMuted}>
                {m.answered === 0
                  ? 'Abrir e ler a aula não basta para dizer que você dominou o assunto. Responda os exercícios para eu avaliar.'
                  : `Você respondeu ${m.answered} de ${m.total} questões. Pontuação de domínio: ${Math.round(m.score * 100)}%.`}
              </Text>
            </View>
          </View>
          <Text style={type.caption}>Critério: domínio exige todas as questões respondidas, pelo menos 75% de pontuação (acertos de primeira valem mais) e nenhum erro em aberto.</Text>
          <Button label={m.answered ? 'Refazer verificação' : 'Fazer verificação de domínio'} icon="ribbon-outline" onPress={onGoExercises} />
          {!state.topicProgress[topic.id]?.completed && (
            <Button label="Marcar aula como concluída" variant="secondary" icon="checkmark" onPress={() => actions.completeLesson(topic.id, topic.title)} />
          )}
        </View>
      );
    }
  }
  return null;
}

function Info({ icon, title, text }: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; text: string }) {
  const { state } = useApp();
  return (
    <View style={{ flexDirection: 'row', gap: space.md }}>
      <Ionicons name={icon} size={20} color={colors.accent} style={{ marginTop: 2 }} />
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={type.label}>{title}</Text>
        <T scale={state.textScale}>{text}</T>
      </View>
    </View>
  );
}

function ModeTag({ label }: { label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ height: 1, flex: 1, backgroundColor: colors.border }} />
      <Text style={[type.label, { color: colors.accent }]}>{label}</Text>
      <View style={{ height: 1, flex: 1, backgroundColor: colors.border }} />
    </View>
  );
}

function NotePanel({ topicId }: { topicId: string }) {
  const { state, actions } = useApp();
  const [text, setText] = useState(state.notes[topicId] ?? '');
  return (
    <Card elevated>
      <Text style={type.label}>Suas anotações</Text>
      <TextInput
        value={text}
        onChangeText={(t) => {
          setText(t);
          actions.setNote(topicId, t);
        }}
        placeholder="Escreva com suas palavras o que entendeu..."
        placeholderTextColor="rgba(185,174,191,0.6)"
        multiline
        style={s.note}
        accessibilityLabel="Anotação da aula"
      />
      <Text style={type.caption}>Salvo automaticamente. Também aparece na sua biblioteca.</Text>
    </Card>
  );
}

function ReportPanel({ topicId, section, onDone }: { topicId: string; section: string; onDone: () => void }) {
  const { actions } = useApp();
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <Card>
        <Text style={type.body}>Obrigado! O aviso foi registrado e vai ajudar a revisar este conteúdo.</Text>
        <Button compact variant="secondary" label="Fechar" onPress={onDone} />
      </Card>
    );
  return (
    <Card>
      <Text style={type.label}>O que está errado ou confuso em "{section}"?</Text>
      <TextInput value={text} onChangeText={setText} multiline placeholder="Descreva o problema" placeholderTextColor="rgba(185,174,191,0.6)" style={s.note} accessibilityLabel="Descrição do problema" />
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Button compact variant="ghost" label="Cancelar" onPress={onDone} />
        <Button
          compact
          label="Enviar aviso"
          disabled={!text.trim()}
          onPress={() => {
            actions.addReport(`[${section}] ${text.trim()}`, topicId);
            setSent(true);
          }}
        />
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  secChip: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  secChipOn: { backgroundColor: 'rgba(120,70,216,0.35)', borderColor: colors.accent },
  secChipText: { fontFamily: fonts.medium, fontSize: 13, color: colors.textMuted },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.sm, backgroundColor: 'rgba(22,13,28,0.96)', borderTopWidth: 1, borderTopColor: colors.border },
  ask: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', paddingHorizontal: 14, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: colors.elevated, borderWidth: 1, borderColor: colors.borderStrong },
  num: { width: 26, height: 26, borderRadius: 13, backgroundColor: 'rgba(120,70,216,0.35)', alignItems: 'center', justifyContent: 'center' },
  numText: { fontFamily: fonts.semibold, color: colors.text, fontSize: 13 },
  step: { flexDirection: 'row', gap: space.md, backgroundColor: colors.surface, padding: space.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border },
  mono: { fontFamily: fonts.math, color: colors.text },
  note: { minHeight: 100, color: colors.text, fontFamily: fonts.regular, fontSize: 15, textAlignVertical: 'top', backgroundColor: colors.surface, borderRadius: radius.sm, padding: space.md, borderWidth: 1, borderColor: colors.border },
});

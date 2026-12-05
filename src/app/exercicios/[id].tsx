// Exercícios + Correção e análise de resposta (seções 4.10 e 4.11).
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { CodeCard } from '@/components/Blocks';
import { Owl } from '@/components/Owl';
import { Button, Card, MasteryBadge, Pill, ProgressBar, Screen, T, TopBar, tap } from '@/components/ui';
import { getTopic } from '@/data/catalog';
import type { Exercise } from '@/data/types';
import { topicMastery } from '@/lib/progress';
import { parseNumber } from '@/lib/tutor';
import { useStudyTimer } from '@/lib/useStudyTimer';
import { useApp } from '@/store/AppContext';
import { colors, fonts, radius, space, type } from '@/theme';

type Verdict = 'correta' | 'parcial' | 'incorreta';

interface Result {
  verdict: Verdict;
  answerText: string;
  diagnosis: string;
}

const LETTERS = 'ABCDE';

function evaluate(ex: Exercise, choice: number | null, raw: string): Result | { error: string } {
  if (ex.kind === 'choice') {
    if (choice === null) return { error: 'Escolha uma alternativa.' };
    if (choice === ex.answer) return { verdict: 'correta', answerText: ex.options[choice], diagnosis: '' };
    return { verdict: 'incorreta', answerText: ex.options[choice], diagnosis: ex.whyWrong[choice] ?? 'Essa alternativa não atende ao que foi pedido.' };
  }
  const v = parseNumber(raw);
  if (v === null) return { error: 'Digite um número. Use vírgula ou ponto para decimais; frações como 1/6 também valem.' };
  const answerText = `${raw.trim()}${ex.unit ? ' ' + ex.unit : ''}`;
  if (Math.abs(v - ex.answer) <= ex.tolerance + 1e-9) return { verdict: 'correta', answerText, diagnosis: '' };
  const common = ex.commonWrong?.find((w) => Math.abs(w.value - v) <= Math.max(ex.tolerance, 1e-9));
  if (common) return { verdict: 'incorreta', answerText, diagnosis: common.why };
  if (ex.answer !== 0 && Math.abs(v + ex.answer) <= ex.tolerance + 1e-9)
    return { verdict: 'parcial', answerText, diagnosis: 'O valor absoluto está certo, mas o sinal não. Revise a etapa em que um termo negativo aparece.' };
  if (ex.answer !== 0 && Math.abs(v - ex.answer) / Math.abs(ex.answer) <= 0.05)
    return { verdict: 'parcial', answerText, diagnosis: 'Você chegou muito perto. Confira arredondamentos e a última conta.' };
  return { verdict: 'incorreta', answerText, diagnosis: 'O resultado não confere. Refaça o raciocínio etapa por etapa, conferindo sinais e unidades.' };
}

export default function Exercicios() {
  const { id, q } = useLocalSearchParams<{ id: string; q?: string }>();
  const topic = getTopic(id);
  const { state, actions } = useApp();
  useStudyTimer();

  const list = useMemo(() => {
    if (!topic) return [];
    const sorted = [...topic.exercises].sort((a, b) => a.difficulty - b.difficulty);
    return q ? sorted.filter((e) => e.id === q) : sorted;
  }, [topic, q]);

  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [raw, setRaw] = useState('');
  const [hints, setHints] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [formError, setFormError] = useState('');
  const [showSolution, setShowSolution] = useState(false);
  const [session, setSession] = useState<Record<string, Verdict>>({});
  const [done, setDone] = useState(false);

  if (!topic || !list.length) {
    return (
      <Screen>
        <TopBar title="Exercícios" />
        <Text style={type.bodyMuted}>Nenhum exercício encontrado.</Text>
      </Screen>
    );
  }

  const ex = list[idx];
  const reviewTopic = ex.reviewTopicId ? getTopic(ex.reviewTopicId) : undefined;

  const resetQuestion = () => {
    setChoice(null);
    setRaw('');
    setHints(0);
    setResult(null);
    setFormError('');
    setShowSolution(false);
  };

  const check = () => {
    const r = evaluate(ex, choice, raw);
    if ('error' in r) {
      setFormError(r.error);
      return;
    }
    setFormError('');
    setResult(r);
    actions.recordAttempt(ex, topic.id, ex.kind === 'choice' ? String(choice) : raw.trim(), r.verdict === 'correta', hints);
    setSession((s) => ({ ...s, [ex.id]: s[ex.id] === 'correta' ? 'correta' : r.verdict }));
    if (Object.keys(session).length === 0) actions.logActivity({ type: 'exercicio', topicId: topic.id, label: `Praticou ${topic.title}` });
  };

  const next = () => {
    if (idx < list.length - 1) {
      setIdx(idx + 1);
      resetQuestion();
    } else setDone(true);
  };

  if (done) {
    const correct = Object.values(session).filter((v) => v === 'correta').length;
    const m = topicMastery(state, topic);
    return (
      <Screen>
        <TopBar title={topic.title} subtitle="Resultado" />
        <View style={{ alignItems: 'center', gap: space.md, marginTop: space.lg }}>
          <Owl size={120} mood={correct === list.length ? 'comemorando' : correct >= list.length / 2 ? 'incentivando' : 'explicando'} animated />
          <Text style={type.display}>
            {correct} de {list.length}
          </Text>
          <Text style={[type.bodyMuted, { textAlign: 'center' }]}>
            {correct === list.length
              ? 'Excelente! Você acertou tudo nesta rodada.'
              : 'Cada erro mostra exatamente o que revisar. Eles já estão no seu caderno de erros.'}
          </Text>
          <MasteryBadge status={m.status} />
        </View>
        <Card>
          {list.map((e, i) => (
            <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 6 }}>
              <Ionicons
                name={session[e.id] === 'correta' ? 'checkmark-circle' : session[e.id] === 'parcial' ? 'remove-circle' : session[e.id] ? 'close-circle' : 'ellipse-outline'}
                size={20}
                color={session[e.id] === 'correta' ? colors.success : session[e.id] === 'parcial' ? colors.warning : session[e.id] ? colors.feedback : colors.textMuted}
              />
              <Text style={[type.body, { flex: 1, fontSize: 14 }]}>Questão {i + 1} · {e.concept}</Text>
            </View>
          ))}
        </Card>
        <Button label="Voltar para a aula" onPress={() => router.replace(`/aula/${topic.id}`)} />
        <Button label="Abrir caderno de erros" variant="secondary" onPress={() => router.push('/revisao')} />
        <Button
          label="Praticar de novo"
          variant="ghost"
          onPress={() => {
            setIdx(0);
            setSession({});
            setDone(false);
            resetQuestion();
          }}
        />
      </Screen>
    );
  }

  const [code, question] = splitPrompt(ex.prompt);
  const answered = !!result;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={['top', 'bottom']}>
        <TopBar title={topic.title} subtitle={q ? 'Refazer questão' : `Questão ${idx + 1} de ${list.length}`} />
        <ProgressBar value={(idx + (answered ? 1 : 0)) / list.length} height={6} />
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <Pill text={['', 'Básico', 'Intermediário', 'Avançado'][ex.difficulty]} tone={ex.difficulty === 1 ? 'success' : ex.difficulty === 2 ? 'warning' : 'feedback'} />
          <Pill text={ex.kind === 'choice' ? 'Objetiva' : 'Numérica'} />
        </View>

        {code ? <CodeCard code={code} /> : null}
        <T scale={state.textScale} style={{ fontFamily: fonts.medium, fontSize: 17, lineHeight: 26 }}>{question}</T>

        {ex.kind === 'choice' ? (
          <View style={{ gap: space.sm }}>
            {ex.options.map((o, i) => {
              const selected = choice === i;
              const isAnswer = answered && (result!.verdict === 'correta' || showSolution) && i === ex.answer;
              const isWrongPick = answered && selected && result!.verdict !== 'correta';
              return (
                <Pressable
                  key={i}
                  disabled={answered}
                  onPress={() => {
                    tap();
                    setChoice(i);
                    setFormError('');
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected, disabled: answered }}
                  style={[s.option, selected && s.optionOn, isAnswer && s.optionRight, isWrongPick && s.optionWrong]}
                >
                  <View style={[s.letter, selected && { backgroundColor: colors.primary }]}>
                    <Text style={s.letterText}>{LETTERS[i]}</Text>
                  </View>
                  <Text style={[type.body, { flex: 1, fontSize: 15 }]}>{o}</Text>
                  {isAnswer && <Ionicons name="checkmark-circle" size={20} color={colors.success} />}
                  {isWrongPick && <Ionicons name="close-circle" size={20} color={colors.feedback} />}
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            <TextInput
              value={raw}
              onChangeText={(t) => {
                setRaw(t);
                setFormError('');
              }}
              editable={!answered}
              placeholder="Sua resposta"
              placeholderTextColor="rgba(185,174,191,0.6)"
              keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
              style={[s.input, answered && { opacity: 0.7 }]}
              accessibilityLabel="Resposta numérica"
              onSubmitEditing={!answered ? check : undefined}
            />
            {ex.unit ? <Text style={[type.subtitle, { color: colors.textMuted }]}>{ex.unit}</Text> : null}
          </View>
        )}
        {formError ? <Text style={[type.label, { color: colors.feedback }]}>{formError}</Text> : null}

        {hints > 0 && (
          <View style={{ gap: space.sm }}>
            {ex.hints.slice(0, hints).map((h, i) => (
              <View key={i} style={s.hint}>
                <Ionicons name="bulb-outline" size={16} color={colors.warning} />
                <Text style={[type.body, { flex: 1, fontSize: 14, lineHeight: 21 }]}>
                  Dica {i + 1}: {h}
                </Text>
              </View>
            ))}
          </View>
        )}

        {!answered ? (
          <View style={{ gap: space.sm }}>
            <Button label="Verificar resposta" onPress={check} />
            {hints < ex.hints.length && <Button label={`Pedir dica (${ex.hints.length - hints} disponível${ex.hints.length - hints > 1 ? 'is' : ''})`} variant="secondary" icon="bulb-outline" onPress={() => setHints(hints + 1)} />}
          </View>
        ) : (
          <Feedback
            ex={ex}
            result={result!}
            showSolution={showSolution}
            onReveal={() => setShowSolution(true)}
            onRetry={resetQuestion}
            onNext={next}
            isLast={idx === list.length - 1}
            reviewTitle={reviewTopic?.title}
            onReview={reviewTopic ? () => router.push(`/aula/${reviewTopic.id}`) : undefined}
            onAsk={() => router.push({ pathname: '/tutora', params: { topicId: topic.id } })}
          />
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

function Feedback({
  ex,
  result,
  showSolution,
  onReveal,
  onRetry,
  onNext,
  isLast,
  reviewTitle,
  onReview,
  onAsk,
}: {
  ex: Exercise;
  result: Result;
  showSolution: boolean;
  onReveal: () => void;
  onRetry: () => void;
  onNext: () => void;
  isLast: boolean;
  reviewTitle?: string;
  onReview?: () => void;
  onAsk: () => void;
}) {
  const ok = result.verdict === 'correta';
  const tone = ok ? colors.success : result.verdict === 'parcial' ? colors.warning : colors.feedback;
  const title = ok ? 'Resposta correta' : result.verdict === 'parcial' ? 'Parcialmente correta' : 'Ainda não';
  const expected = ex.kind === 'choice' ? `${LETTERS[ex.answer]}) ${ex.options[ex.answer]}` : `${String(Math.round(ex.answer * 10000) / 10000).replace('.', ',')}${ex.unit ? ' ' + ex.unit : ''}`;

  return (
    <View style={{ gap: space.md }}>
      <Card style={{ borderColor: tone + '88' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Owl size={56} mood={ok ? 'comemorando' : 'incentivando'} />
          <View style={{ flex: 1 }}>
            <Text style={[type.subtitle, { color: tone }]}>{title}</Text>
            <Text style={type.caption}>Conceito: {ex.concept}</Text>
          </View>
        </View>
        <View style={s.compare}>
          <View style={{ flex: 1 }}>
            <Text style={type.caption}>Sua resposta</Text>
            <Text style={[type.body, { fontFamily: fonts.medium }]}>{result.answerText}</Text>
          </View>
          {(ok || showSolution) && (
            <View style={{ flex: 1 }}>
              <Text style={type.caption}>Esperada</Text>
              <Text style={[type.body, { fontFamily: fonts.medium, color: colors.success }]}>{expected}</Text>
            </View>
          )}
        </View>
        {!ok && (
          <View style={{ gap: 4 }}>
            <Text style={type.label}>Onde o raciocínio desviou</Text>
            <Text style={type.body}>{result.diagnosis}</Text>
          </View>
        )}
        {(ok || showSolution) && (
          <View style={{ gap: 4 }}>
            <Text style={type.label}>Resolução</Text>
            <Text style={type.body}>{ex.explanation}</Text>
          </View>
        )}
      </Card>

      {!ok && onReview && (
        <Card onPress={onReview} accessibilityLabel={`Revisar ${reviewTitle}`}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <Ionicons name="return-down-back-outline" size={20} color={colors.accent} />
            <Text style={[type.body, { flex: 1, fontSize: 14 }]}>Pode valer revisar o pré-requisito: {reviewTitle}</Text>
          </View>
        </Card>
      )}

      {!ok && <Text style={type.caption}>A questão foi salva no caderno de erros para você revisar depois.</Text>}

      <View style={{ gap: space.sm }}>
        {!ok && <Button label="Tentar novamente" icon="refresh" onPress={onRetry} />}
        <Button label={isLast ? 'Ver resultado' : 'Próxima questão'} variant={ok ? 'primary' : 'secondary'} onPress={onNext} />
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          {!ok && !showSolution && <Button compact variant="ghost" label="Ver resolução" onPress={onReveal} style={{ flex: 1 }} />}
          <Button compact variant="ghost" icon="chatbubble-ellipses-outline" label="Perguntar à coruja" onPress={onAsk} style={{ flex: 1 }} />
        </View>
      </View>
    </View>
  );
}

function splitPrompt(prompt: string): [string | null, string] {
  const parts = prompt.split('\n\n');
  if (parts.length > 1) return [parts.slice(0, -1).join('\n\n'), parts[parts.length - 1]];
  return [null, prompt];
}

const s = StyleSheet.create({
  option: { flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, minHeight: 52 },
  optionOn: { borderColor: colors.accent, backgroundColor: 'rgba(120,70,216,0.18)' },
  optionRight: { borderColor: colors.success, backgroundColor: 'rgba(112,201,160,0.12)' },
  optionWrong: { borderColor: colors.feedback, backgroundColor: 'rgba(240,120,150,0.12)' },
  letter: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.elevated, alignItems: 'center', justifyContent: 'center' },
  letterText: { fontFamily: fonts.semibold, color: colors.text, fontSize: 13 },
  input: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.borderStrong, paddingHorizontal: 16, paddingVertical: 14, color: colors.text, fontFamily: fonts.math, fontSize: 18 },
  hint: { flexDirection: 'row', gap: 8, padding: space.md, borderRadius: radius.sm, backgroundColor: 'rgba(242,198,109,0.08)', borderWidth: 1, borderColor: 'rgba(242,198,109,0.3)' },
  compare: { flexDirection: 'row', gap: space.md, padding: space.md, backgroundColor: colors.bg, borderRadius: radius.sm },
});

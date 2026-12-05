// Configuração inicial de aprendizagem (seção 4.4).
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Owl, type OwlMood } from '@/components/Owl';
import { Button, Card, Chip, ProgressBar, Screen } from '@/components/ui';
import { areas, disciplines } from '@/data/catalog';
import type { ExplainMode } from '@/data/types';
import { useApp } from '@/store/AppContext';
import type { Goal, SelfLevel } from '@/store/types';
import { colors, space, type } from '@/theme';

const levels: { value: SelfLevel; label: string; desc: string }[] = [
  { value: 'iniciante', label: 'Iniciante', desc: 'Estou começando ou faz tempo que não vejo esses assuntos.' },
  { value: 'intermediario', label: 'Intermediário', desc: 'Conheço o básico, mas tenho dúvidas.' },
  { value: 'avancado', label: 'Avançado', desc: 'Quero aprofundar e praticar problemas difíceis.' },
];

const goals: { value: Goal; label: string }[] = [
  { value: 'prova', label: 'Preparar para prova' },
  { value: 'reforco', label: 'Reforçar a base' },
  { value: 'continua', label: 'Aprender continuamente' },
  { value: 'projeto', label: 'Aplicar em um projeto' },
];

const minutesOptions = [15, 30, 45, 60, 90];

const modes: { value: ExplainMode; label: string; desc: string }[] = [
  { value: 'didatico', label: 'Didático', desc: 'Linguagem simples, passos pequenos e exemplos intuitivos.' },
  { value: 'tecnico', label: 'Técnico', desc: 'Definições formais, notação matemática e hipóteses.' },
  { value: 'integrado', label: 'Integrado', desc: 'Primeiro a intuição, depois a formulação técnica.' },
];

const steps: { title: string; text: string; mood: OwlMood }[] = [
  { title: 'O que você estuda?', text: 'Escolha as áreas que interessam. Dá para mudar depois.', mood: 'neutra' },
  { title: 'Por onde começar?', text: 'Quais disciplinas você quer priorizar agora?', mood: 'pensando' },
  { title: 'Como você se sente nesses assuntos?', text: 'É só um ponto de partida — vou ajustando conforme sua prática.', mood: 'incentivando' },
  { title: 'Qual é seu objetivo e seu tempo?', text: 'Isso ajuda a montar uma meta diária realista.', mood: 'explicando' },
  { title: 'Como prefere as explicações?', text: 'Você pode alternar a qualquer momento dentro das aulas.', mood: 'explicando' },
];

export default function Setup() {
  const { state, actions } = useApp();
  const [step, setStep] = useState(0);
  const [selAreas, setSelAreas] = useState<string[]>(['matematica', 'programacao']);
  const [subjects, setSubjects] = useState<string[]>(['calculo', 'algebra', 'python']);
  const [level, setLevel] = useState<SelfLevel>('intermediario');
  const [goal, setGoal] = useState<Goal>('continua');
  const [minutes, setMinutes] = useState(30);
  const [mode, setMode] = useState<ExplainMode>('integrado');

  const toggle = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const available = disciplines.filter((d) => selAreas.includes(d.areaId));
  const canNext = step === 0 ? selAreas.length > 0 : step === 1 ? subjects.length > 0 : true;

  const finish = () => {
    actions.saveSetup({ areas: selAreas, subjects, level, goal, minutesPerDay: minutes }, mode);
    router.replace('/(tabs)');
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ gap: space.sm }}>
        <Text style={type.caption}>Etapa {step + 1} de {steps.length}</Text>
        <ProgressBar value={(step + 1) / steps.length} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <Owl size={72} mood={steps[step].mood} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text style={type.title}>{steps[step].title}</Text>
          <Text style={type.bodyMuted}>{steps[step].text}</Text>
        </View>
      </View>
      {step === 0 && (
        <View style={{ gap: space.sm }}>
          {areas.map((a) => (
            <Chip key={a.id} icon={a.icon as never} label={a.title} selected={selAreas.includes(a.id)} onPress={() => toggle(selAreas, setSelAreas, a.id)} />
          ))}
        </View>
      )}

      {step === 1 && (
        <View style={{ gap: space.sm }}>
          {available.map((d) => (
            <Card key={d.id} onPress={() => toggle(subjects, setSubjects, d.id)} style={subjects.includes(d.id) ? { borderColor: colors.accent, backgroundColor: 'rgba(120,70,216,0.18)' } : undefined} accessibilityLabel={d.title}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={type.subtitle}>{d.title}</Text>
                  <Text style={type.caption}>{d.available ? d.short : 'Conteúdo em preparação'}</Text>
                </View>
                <Text style={[type.label, { color: subjects.includes(d.id) ? colors.accent : colors.textMuted }]}>{subjects.includes(d.id) ? 'Selecionada' : 'Selecionar'}</Text>
              </View>
            </Card>
          ))}
          {!available.length && <Text style={type.bodyMuted}>Volte e escolha pelo menos uma área.</Text>}
        </View>
      )}

      {step === 2 && (
        <View style={{ gap: space.sm }}>
          {levels.map((l) => (
            <Card key={l.value} onPress={() => setLevel(l.value)} style={level === l.value ? { borderColor: colors.accent, backgroundColor: 'rgba(120,70,216,0.18)' } : undefined} accessibilityLabel={l.label}>
              <Text style={type.subtitle}>{l.label}</Text>
              <Text style={type.bodyMuted}>{l.desc}</Text>
            </Card>
          ))}
        </View>
      )}

      {step === 3 && (
        <View style={{ gap: space.lg }}>
          <View style={{ gap: space.sm }}>
            <Text style={type.label}>Objetivo</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {goals.map((g) => (
                <Chip key={g.value} label={g.label} selected={goal === g.value} onPress={() => setGoal(g.value)} />
              ))}
            </View>
          </View>
          <View style={{ gap: space.sm }}>
            <Text style={type.label}>Tempo disponível por dia</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {minutesOptions.map((m) => (
                <Chip key={m} label={`${m} min`} selected={minutes === m} onPress={() => setMinutes(m)} />
              ))}
            </View>
          </View>
        </View>
      )}

      {step === 4 && (
        <View style={{ gap: space.sm }}>
          {modes.map((m) => (
            <Card key={m.value} onPress={() => setMode(m.value)} style={mode === m.value ? { borderColor: colors.accent, backgroundColor: 'rgba(120,70,216,0.18)' } : undefined} accessibilityLabel={m.label}>
              <Text style={type.subtitle}>{m.label}</Text>
              <Text style={type.bodyMuted}>{m.desc}</Text>
            </Card>
          ))}
        </View>
      )}

      <View style={{ flexDirection: 'row', gap: space.md, marginTop: space.md }}>
        {step > 0 && <Button label="Voltar" variant="secondary" onPress={() => setStep(step - 1)} style={{ flex: 1 }} />}
        <Button label={step === steps.length - 1 ? `Começar, ${state.user?.name?.split(' ')[0] ?? ''}`.trim().replace(/,$/, '') : 'Continuar'} onPress={() => (step === steps.length - 1 ? finish() : setStep(step + 1))} disabled={!canNext} style={{ flex: 2 }} />
      </View>
    </Screen>
  );
}

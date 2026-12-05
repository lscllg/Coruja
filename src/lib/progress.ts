// Cálculo de domínio, recomendações e estatísticas.
// Diretriz do documento: não afirmar domínio só porque a aula foi aberta — usar evidências de prática.

import { disciplines, getTopic, orderedTopicIds, topics } from '@/data/catalog';
import type { Topic } from '@/data/types';
import type { AppState } from '@/store/types';
import { dayKey, lastNDays } from './dates';

export const LESSON_SECTIONS = [
  { key: 'visao', label: 'Visão geral' },
  { key: 'objetivos', label: 'Objetivos' },
  { key: 'explicacao', label: 'Explicação' },
  { key: 'exemplo', label: 'Exemplo resolvido' },
  { key: 'visual', label: 'Visualização' },
  { key: 'pratique', label: 'Pratique' },
  { key: 'erros', label: 'Erros comuns' },
  { key: 'resumo', label: 'Resumo' },
  { key: 'dominio', label: 'Verificação de domínio' },
] as const;

export type MasteryStatus = 'novo' | 'estudando' | 'praticando' | 'revisar' | 'dominado';

export const masteryLabel: Record<MasteryStatus, string> = {
  novo: 'Não iniciado',
  estudando: 'Estudando',
  praticando: 'Praticando',
  revisar: 'Precisa de revisão',
  dominado: 'Dominado',
};

export interface Mastery {
  status: MasteryStatus;
  /** 0–1, baseado apenas em exercícios. */
  score: number;
  answered: number;
  total: number;
}

export function topicMastery(state: AppState, topic: Topic): Mastery {
  const total = topic.exercises.length;
  let score = 0;
  let answered = 0;
  let wrong = 0;
  for (const ex of topic.exercises) {
    const a = state.attempts[ex.id];
    if (!a) continue;
    answered++;
    if (a.firstTryCorrect) score += 1;
    else if (a.correct) score += 0.6;
    else wrong++;
  }
  score = total ? score / total : 0;
  const prog = state.topicProgress[topic.id];
  const openErrors = state.errorBook.filter((e) => e.topicId === topic.id && !e.resolved).length;

  let status: MasteryStatus = 'novo';
  if (answered === total && total > 0 && score >= 0.75 && openErrors === 0) status = 'dominado';
  else if (answered > 0 && (wrong >= 2 || (answered === total && score < 0.5) || openErrors >= 2)) status = 'revisar';
  else if (answered > 0) status = 'praticando';
  else if (prog) status = 'estudando';
  return { status, score, answered, total };
}

export function lessonProgress(state: AppState, topicId: string) {
  const p = state.topicProgress[topicId];
  if (!p) return 0;
  if (p.completed) return 1;
  return Math.min(1, p.sectionsSeen.length / LESSON_SECTIONS.length);
}

export function disciplineProgress(state: AppState, disciplineId: string) {
  const ts = topics.filter((t) => t.disciplineId === disciplineId);
  if (!ts.length) return 0;
  const sum = ts.reduce((acc, t) => acc + (lessonProgress(state, t.id) * 0.5 + topicMastery(state, t).score * 0.5), 0);
  return sum / ts.length;
}

const prereqsMet = (state: AppState, t: Topic) =>
  t.prereqs.every((p) => {
    const pt = getTopic(p);
    if (!pt) return true;
    const m = topicMastery(state, pt);
    return state.topicProgress[p]?.completed || m.status === 'dominado' || m.status === 'praticando';
  });

/** Próximos tópicos recomendados, considerando pré-requisitos, desempenho e assuntos escolhidos. */
export function recommendations(state: AppState, limit = 3): { topic: Topic; reason: string }[] {
  const chosen = state.setup?.subjects?.length ? state.setup.subjects : null;
  const order = orderedTopicIds
    .map((id) => getTopic(id)!)
    .filter(Boolean)
    .filter((t) => !chosen || chosen.includes(t.disciplineId));
  const pool = order.length ? order : orderedTopicIds.map((id) => getTopic(id)!);

  const out: { topic: Topic; reason: string }[] = [];
  const push = (topic: Topic, reason: string) => {
    if (!out.find((o) => o.topic.id === topic.id)) out.push({ topic, reason });
  };

  for (const t of pool) {
    const m = topicMastery(state, t);
    if (m.status === 'revisar') push(t, 'Os exercícios indicam que vale revisar');
  }
  for (const t of pool) {
    const m = topicMastery(state, t);
    if (m.status === 'estudando' || m.status === 'praticando') push(t, m.status === 'estudando' ? 'Você começou esta aula' : 'Faltam exercícios para confirmar o domínio');
  }
  for (const t of pool) {
    const m = topicMastery(state, t);
    if (m.status === 'novo' && prereqsMet(state, t)) push(t, t.prereqs.length ? 'Pré-requisitos concluídos' : 'Bom ponto de partida');
  }
  return out.slice(0, limit);
}

export function todayMinutes(state: AppState) {
  return state.minutesByDay[dayKey()] ?? 0;
}

export function weekMinutes(state: AppState) {
  return lastNDays(7).map((d) => ({ date: d, minutes: state.minutesByDay[dayKey(d)] ?? 0 }));
}

export function accuracyByDiscipline(state: AppState) {
  return disciplines
    .filter((d) => d.available)
    .map((d) => {
      const ts = topics.filter((t) => t.disciplineId === d.id);
      let correct = 0;
      let total = 0;
      for (const t of ts)
        for (const ex of t.exercises) {
          const a = state.attempts[ex.id];
          if (!a) continue;
          total++;
          if (a.correct) correct++;
        }
      return { discipline: d, correct, total, rate: total ? correct / total : null };
    });
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

export function achievements(state: AppState, streak: number): Achievement[] {
  const completed = Object.values(state.topicProgress).filter((p) => p.completed).length;
  const attempts = Object.values(state.attempts);
  const correct = attempts.filter((a) => a.correct).length;
  const mastered = topics.filter((t) => topicMastery(state, t).status === 'dominado').length;
  const resolvedErrors = state.errorBook.filter((e) => e.resolved).length;
  return [
    { id: 'primeira-aula', title: 'Primeiro voo', description: 'Concluir a primeira aula', icon: 'book-outline', unlocked: completed >= 1 },
    { id: 'dez-acertos', title: 'Mão na massa', description: 'Acertar 10 exercícios', icon: 'checkmark-done-outline', unlocked: correct >= 10 },
    { id: 'dominio', title: 'Domínio comprovado', description: 'Dominar um tópico com base nos exercícios', icon: 'ribbon-outline', unlocked: mastered >= 1 },
    { id: 'erro-revisado', title: 'Errar faz parte', description: 'Resolver uma questão do caderno de erros', icon: 'refresh-outline', unlocked: resolvedErrors >= 1 },
    { id: 'tres-dias', title: 'Constância', description: 'Estudar 3 dias seguidos', icon: 'flame-outline', unlocked: streak >= 3 },
    { id: 'tres-dominios', title: 'Coruja sábia', description: 'Dominar 3 tópicos', icon: 'school-outline', unlocked: mastered >= 3 },
  ];
}

export const XP_PER_LEVEL = 200;
export const levelFromXp = (xp: number) => ({ level: Math.floor(xp / XP_PER_LEVEL) + 1, into: xp % XP_PER_LEVEL });

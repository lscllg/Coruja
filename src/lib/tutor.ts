// Tutora IA — a coruja.
//
// Dois modos:
// 1. Conectada: se EXPO_PUBLIC_TUTOR_URL estiver definida (ex.: uma Edge Function do Supabase,
//    ver supabase/functions/coruja-tutor), as mensagens vão para um modelo de linguagem.
//    A chave da API fica no servidor, nunca no app.
// 2. Offline: respostas montadas só a partir do conteúdo validado das aulas. Nada é inventado —
//    quando a pergunta foge do conteúdo, a coruja diz isso.

import { getDiscipline, getTopic, searchTopics, findExercise } from '@/data/catalog';
import type { Block, ExplainMode, Topic } from '@/data/types';
import type { AppState, ChatMessage } from '@/store/types';

export type QuickAction = 'simples' | 'tecnico' | 'exemplo' | 'exercicio' | 'onde-errei' | 'socratica';

export const QUICK_ACTIONS: { key: QuickAction; label: string }[] = [
  { key: 'simples', label: 'Explique de forma mais simples' },
  { key: 'tecnico', label: 'Seja mais técnico' },
  { key: 'exemplo', label: 'Dê um exemplo' },
  { key: 'exercicio', label: 'Crie um exercício' },
  { key: 'onde-errei', label: 'Mostre onde errei' },
  { key: 'socratica', label: 'Me faça uma pergunta' },
];

export interface TutorReply {
  text: string;
  source: 'conteudo' | 'ia' | 'sistema';
}

const TUTOR_URL = process.env.EXPO_PUBLIC_TUTOR_URL;
export const tutorIsConnected = !!TUTOR_URL;

const blockToText = (b: Block): string => {
  switch (b.kind) {
    case 'text':
      return b.text;
    case 'formula':
      return [b.expr, ...(b.legend ?? []).map((l) => `• ${l.sym}: ${l.meaning}`), b.conditions ? `Condições: ${b.conditions}` : '']
        .filter(Boolean)
        .join('\n');
    case 'callout':
      return `${b.title ? b.title + ': ' : ''}${b.text}`;
    case 'list':
      return b.items.map((i) => `• ${i}`).join('\n');
    case 'code':
      return `${b.code}${b.output ? `\n# saída:\n${b.output}` : ''}`;
  }
};

function systemPrompt(topic: Topic | undefined, mode: ExplainMode, level?: string) {
  const d = topic ? getDiscipline(topic.disciplineId) : undefined;
  return [
    'Você é a Coruja, tutora de estudos para estudantes de engenharia e cursos técnicos. Responda em português do Brasil.',
    'Personalidade: paciente, inteligente, acolhedora e objetiva. Incentive sem infantilizar.',
    'Ensine para a compreensão: comece pelo conceito e pelo objetivo, depois as fórmulas. Explique cada variável, unidade e condição de uso.',
    'Responda em etapas curtas. Não entregue a solução completa de um exercício de cara: dê uma pista ou faça uma pergunta socrática primeiro, a menos que o estudante peça a resolução.',
    'Reconheça incertezas. Nunca invente fórmulas, referências ou resultados. Se não souber, diga.',
    'Sempre que fizer sentido, relacione com circuitos, controle, automação, CLP ou programação.',
    `Modo de explicação preferido: ${mode === 'didatico' ? 'didático (linguagem simples, passos pequenos)' : mode === 'tecnico' ? 'técnico (formal, com notação e hipóteses)' : 'integrado (primeiro didático, depois a formulação técnica)'}.`,
    level ? `Nível declarado pelo estudante: ${level}.` : '',
    topic
      ? `Contexto: disciplina ${d?.title}, tópico "${topic.title}". Objetivos: ${topic.objectives.join('; ')}. Erros comuns: ${topic.mistakes.map((m) => m.mistake).join('; ')}.`
      : 'O estudante está fora de uma aula específica.',
  ]
    .filter(Boolean)
    .join('\n');
}

async function askRemote(topic: Topic | undefined, state: AppState, history: ChatMessage[], userText: string): Promise<TutorReply> {
  const messages = [...history.filter((m) => m.role === 'user' || m.source === 'ia'), { role: 'user', text: userText }]
    .slice(-12)
    .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
  const res = await fetch(TUTOR_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system: systemPrompt(topic, state.mode, state.setup?.level), messages }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { reply?: string };
  if (!data.reply) throw new Error('Resposta vazia');
  return { text: data.reply, source: 'ia' };
}

const ACTION_PROMPTS: Record<QuickAction, string> = {
  simples: 'Explique o conceito deste tópico de forma mais simples, com uma analogia.',
  tecnico: 'Explique este tópico de forma mais técnica, com definições formais e hipóteses.',
  exemplo: 'Dê um exemplo novo, resolvido passo a passo, ligado à engenharia.',
  exercicio: 'Crie um exercício novo sobre este tópico, sem mostrar a resposta. Eu vou tentar resolver.',
  'onde-errei': 'Analise meu último erro neste tópico e me mostre em que etapa errei, sem só dar a resposta.',
  socratica: 'Em vez de me dar a resposta, me faça uma pergunta que me ajude a raciocinar sobre este tópico.',
};

function lastError(state: AppState, topicId?: string) {
  return state.errorBook.find((e) => !e.resolved && (!topicId || e.topicId === topicId));
}

function localAction(action: QuickAction, topic: Topic, state: AppState, history: ChatMessage[]): TutorReply {
  switch (action) {
    case 'simples':
      return { source: 'conteudo', text: topic.didactic.slice(0, 4).map(blockToText).join('\n\n') };
    case 'tecnico':
      return { source: 'conteudo', text: topic.technical.slice(0, 4).map(blockToText).join('\n\n') };
    case 'exemplo': {
      const e = topic.example;
      return {
        source: 'conteudo',
        text: `${e.statement}\n\n${e.steps.map((s, i) => `${i + 1}. ${s.do}\n   Por quê: ${s.why}`).join('\n')}\n\nResultado: ${e.result}`,
      };
    }
    case 'exercicio': {
      const asked = history.filter((m) => m.role === 'owl' && m.text.startsWith('Tente este')).length;
      const pending = topic.exercises.filter((x) => !state.attempts[x.id]?.correct);
      const pool = pending.length ? pending : topic.exercises;
      const ex = pool[asked % pool.length];
      const options = ex.kind === 'choice' ? '\n\n' + ex.options.map((o, i) => `${String.fromCharCode(65 + i)}) ${o}`).join('\n') : '';
      return {
        source: 'conteudo',
        text: `Tente este (nível ${ex.difficulty}):\n\n${ex.prompt}${options}\n\nDica, se precisar: ${ex.hints[0]}\n\nPara responder e receber correção, abra a aba de exercícios do tópico.`,
      };
    }
    case 'onde-errei': {
      const err = lastError(state, topic.id);
      if (!err) return { source: 'sistema', text: 'Não encontrei nenhum erro em aberto neste tópico. Quando você errar um exercício, ele vai para o caderno de erros e eu consigo analisar com você.' };
      const ex = findExercise(err.exerciseId);
      if (!ex) return { source: 'sistema', text: 'Não consegui localizar esse exercício.' };
      let diag = '';
      if (ex.kind === 'choice') {
        const idx = Number(err.answer);
        diag = ex.whyWrong[idx] ?? '';
        return {
          source: 'conteudo',
          text: `Exercício: ${ex.prompt}\n\nVocê marcou: ${ex.options[idx] ?? err.answer}\n\nO que provavelmente aconteceu: ${diag || 'essa alternativa não atende ao conceito pedido.'}\n\nConceito envolvido: ${ex.concept}\n\nQuer tentar de novo antes de ver a resolução? Uma pista: ${ex.hints[0]}`,
        };
      }
      const v = parseNumber(err.answer);
      const match = ex.commonWrong?.find((w) => v !== null && Math.abs(w.value - v) <= Math.max(ex.tolerance, 1e-9));
      diag = match?.why ?? 'O valor não confere. Revise etapa por etapa, conferindo sinais e unidades.';
      return {
        source: 'conteudo',
        text: `Exercício: ${ex.prompt}\n\nSua resposta: ${err.answer}\n\nOnde o raciocínio desviou: ${diag}\n\nConceito envolvido: ${ex.concept}\n\nPista para tentar de novo: ${ex.hints[0]}`,
      };
    }
    case 'socratica': {
      const asked = history.filter((m) => m.role === 'owl' && m.text.startsWith('Pergunta para pensar')).length;
      return { source: 'conteudo', text: `Pergunta para pensar:\n\n${topic.socratic[asked % topic.socratic.length]}\n\nEscreva sua resposta aqui. Não precisa estar certa — o raciocínio é o que importa.` };
    }
  }
}

export function parseNumber(raw: string): number | null {
  const s = raw.trim().replace(/\s/g, '').replace(',', '.');
  if (!s) return null;
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (frac) return Number(frac[1]) / Number(frac[2]);
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function localFreeText(text: string, topic: Topic | undefined): TutorReply {
  const q = text.toLowerCase();
  if (topic) {
    // Procura o trecho mais relevante dentro do conteúdo validado do tópico.
    const words = q.split(/[^a-zà-ú0-9²³ⁿ']+/i).filter((w) => w.length > 3);
    const candidates: { score: number; text: string }[] = [];
    const add = (t: string) => {
      const lt = t.toLowerCase();
      const score = words.reduce((acc, w) => acc + (lt.includes(w) ? 1 : 0), 0);
      if (score) candidates.push({ score, text: t });
    };
    [...topic.didactic, ...topic.technical].forEach((b) => add(blockToText(b)));
    topic.mistakes.forEach((m) => add(`Erro comum: ${m.mistake}\nComo evitar: ${m.fix}`));
    topic.summary.quick.forEach((qq) => add(`${qq.q}\n${qq.a}`));
    candidates.sort((a, b) => b.score - a.score);
    if (candidates.length) {
      return {
        source: 'conteudo',
        text: `Isto é o que a aula diz sobre a sua pergunta:\n\n${candidates.slice(0, 2).map((c) => c.text).join('\n\n')}\n\nSe não respondeu, tente uma das opções rápidas abaixo ou reformule com outras palavras.`,
      };
    }
    return {
      source: 'sistema',
      text: `Não encontrei isso no conteúdo de "${topic.title}". No modo offline eu só respondo com o que foi validado nas aulas, para não inventar nada.\n\nUse as opções rápidas (exemplo, explicação mais simples, pergunta socrática) ou conecte a tutora a um modelo de IA para perguntas abertas.`,
    };
  }
  const found = searchTopics(text).slice(0, 3);
  if (found.length) {
    return { source: 'sistema', text: `Encontrei estas aulas relacionadas:\n\n${found.map((t) => `• ${t.title} (${getDiscipline(t.disciplineId)?.title})`).join('\n')}\n\nAbra uma delas e toque em "Perguntar à coruja" para conversarmos com o conteúdo da aula como contexto.` };
  }
  return { source: 'sistema', text: 'Ainda não tenho uma aula sobre isso. No modo offline eu respondo a partir do conteúdo das aulas disponíveis: Cálculo, Álgebra Linear e Python. Tente buscar pelo nome do assunto.' };
}

export async function askTutor(params: {
  state: AppState;
  topicId?: string;
  history: ChatMessage[];
  text?: string;
  action?: QuickAction;
}): Promise<TutorReply> {
  const topic = getTopic(params.topicId);
  if (TUTOR_URL) {
    try {
      const userText = params.action ? ACTION_PROMPTS[params.action] : params.text ?? '';
      let extra = '';
      if (params.action === 'onde-errei') {
        const err = lastError(params.state, topic?.id);
        const ex = err ? findExercise(err.exerciseId) : undefined;
        if (ex && err) extra = `\n\nExercício: ${ex.prompt}\nMinha resposta: ${ex.kind === 'choice' ? ex.options[Number(err.answer)] : err.answer}\nResposta esperada: ${ex.kind === 'choice' ? ex.options[ex.answer] : ex.answer}`;
      }
      return await askRemote(topic, params.state, params.history, userText + extra);
    } catch {
      // Sem conexão ou servidor indisponível: cai para o modo offline e avisa.
      const fallback = params.action && topic ? localAction(params.action, topic, params.state, params.history) : localFreeText(params.text ?? '', topic);
      return { ...fallback, text: `Não consegui falar com o servidor agora, então respondo com o conteúdo da aula.\n\n${fallback.text}` };
    }
  }
  if (params.action) {
    if (!topic) return { source: 'sistema', text: 'Abra uma aula para usar essa opção — eu preciso saber de qual assunto estamos falando.' };
    return localAction(params.action, topic, params.state, params.history);
  }
  return localFreeText(params.text ?? '', topic);
}

// Modelo de dados dos conteúdos (seções 2 e 3 do documento).

export type ExplainMode = 'didatico' | 'tecnico' | 'integrado';
export type Level = 'básico' | 'intermediário' | 'avançado';

export interface FormulaLegend {
  sym: string;
  meaning: string;
}

export type Block =
  | { kind: 'text'; text: string }
  | { kind: 'formula'; expr: string; legend?: FormulaLegend[]; conditions?: string }
  | { kind: 'callout'; tone: 'info' | 'tip' | 'warning' | 'engineering'; title?: string; text: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'code'; code: string; output?: string };

export type Visual =
  | {
      kind: 'plot';
      title: string;
      caption: string;
      f: (x: number) => number;
      xRange: [number, number];
      yRange: [number, number];
      /** Ponto onde desenhar a reta tangente (derivadas). */
      tangentAt?: { x: number; slope: number };
      /** Ponto aberto (função não definida, limites). */
      holeAt?: { x: number; y: number };
      label?: string;
    }
  | {
      kind: 'vectors';
      title: string;
      caption: string;
      vectors: { x: number; y: number; label: string; color: 'primary' | 'accent' | 'feedback' | 'success'; from?: [number, number] }[];
      range: number;
    }
  | {
      kind: 'matrix';
      title: string;
      caption: string;
      steps: { label: string; rows: string[][] }[];
    }
  | {
      kind: 'trace';
      title: string;
      caption: string;
      code: string;
      headers: string[];
      rows: string[][];
    };

export interface WorkedExample {
  statement: string;
  known: string[];
  find: string;
  principle: string;
  steps: { do: string; why: string }[];
  result: string;
  check: string;
  /** "Explicar de outro jeito" */
  altDidactic: string;
  /** "Mostrar uma resolução mais técnica" */
  altTechnical: string;
}

interface ExerciseBase {
  id: string;
  prompt: string;
  /** 1 = básico, 2 = intermediário, 3 = avançado */
  difficulty: 1 | 2 | 3;
  hints: string[];
  explanation: string;
  /** Conceito revisado quando o estudante erra. */
  concept: string;
  /** Tópico pré-requisito sugerido em caso de erro. */
  reviewTopicId?: string;
}

export interface ChoiceExercise extends ExerciseBase {
  kind: 'choice';
  options: string[];
  answer: number;
  /** Explicação do erro específico de cada alternativa incorreta. */
  whyWrong: Record<number, string>;
}

export interface NumericExercise extends ExerciseBase {
  kind: 'numeric';
  answer: number;
  tolerance: number;
  unit?: string;
  /** Respostas erradas comuns e a etapa em que o erro acontece. */
  commonWrong?: { value: number; why: string }[];
}

export type Exercise = ChoiceExercise | NumericExercise;

export interface Topic {
  id: string;
  disciplineId: string;
  title: string;
  minutes: number;
  level: Level;
  prereqs: string[];
  keywords: string[];
  overview: { what: string; why: string; prereqText: string };
  objectives: string[];
  didactic: Block[];
  technical: Block[];
  example: WorkedExample;
  visual?: Visual;
  mistakes: { mistake: string; fix: string }[];
  summary: { points: string[]; formulas: string[]; quick: { q: string; a: string }[] };
  socratic: string[];
  exercises: Exercise[];
}

export interface Module {
  id: string;
  title: string;
  topicIds: string[];
  /** Tópicos já previstos no catálogo, mas ainda sem conteúdo validado. */
  upcoming: string[];
}

export interface Discipline {
  id: string;
  areaId: string;
  title: string;
  short: string;
  description: string;
  icon: string;
  modules: Module[];
  available: boolean;
}

export interface Area {
  id: string;
  title: string;
  icon: string;
  priority?: boolean;
}

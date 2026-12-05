import type { ExplainMode } from '@/data/types';

export interface UserAccount {
  name: string;
  email: string;
  guest: boolean;
  /** SHA-256 da senha + sal. A senha nunca é guardada em texto puro. */
  passwordHash?: string;
  salt?: string;
  createdAt: number;
}

export type Goal = 'prova' | 'reforco' | 'continua' | 'projeto';
export type SelfLevel = 'iniciante' | 'intermediario' | 'avancado';

export interface LearningSetup {
  areas: string[];
  subjects: string[];
  level: SelfLevel;
  goal: Goal;
  minutesPerDay: number;
}

export interface TopicProgress {
  sectionsSeen: string[];
  lastSection: number;
  completed: boolean;
  updatedAt: number;
}

export interface Attempt {
  topicId: string;
  tries: number;
  correct: boolean;
  firstTryCorrect: boolean;
  hintsUsed: number;
  lastAnswer: string;
  at: number;
}

export interface ErrorEntry {
  id: string;
  exerciseId: string;
  topicId: string;
  answer: string;
  at: number;
  resolved: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'owl';
  text: string;
  /** De onde veio a resposta: conteúdo validado da aula ou gerada pela IA. */
  source?: 'conteudo' | 'ia' | 'sistema';
  at: number;
}

export interface Activity {
  id: string;
  type: 'aula' | 'exercicio' | 'tutora' | 'conclusao' | 'foco';
  topicId?: string;
  label: string;
  at: number;
}

export interface SavedItem {
  id: string;
  kind: 'formula' | 'mensagem';
  topicId?: string;
  text: string;
  at: number;
}

export interface Report {
  id: string;
  topicId?: string;
  text: string;
  at: number;
}

export interface AppState {
  onboarded: boolean;
  user: UserAccount | null;
  setup: LearningSetup | null;
  mode: ExplainMode;
  dailyGoalMinutes: number;
  textScale: number;
  remindersEnabled: boolean;
  reminderHour: number;
  topicProgress: Record<string, TopicProgress>;
  attempts: Record<string, Attempt>;
  errorBook: ErrorEntry[];
  favorites: string[];
  notes: Record<string, string>;
  saved: SavedItem[];
  chats: Record<string, ChatMessage[]>;
  activity: Activity[];
  minutesByDay: Record<string, number>;
  studyDays: string[];
  xp: number;
  lastTopicId?: string;
  reports: Report[];
}

export const initialState: AppState = {
  onboarded: false,
  user: null,
  setup: null,
  mode: 'integrado',
  dailyGoalMinutes: 30,
  textScale: 1,
  remindersEnabled: false,
  reminderHour: 19,
  topicProgress: {},
  attempts: {},
  errorBook: [],
  favorites: [],
  notes: {},
  saved: [],
  chats: {},
  activity: [],
  minutesByDay: {},
  studyDays: [],
  xp: 0,
  reports: [],
};

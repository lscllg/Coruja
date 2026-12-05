import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import type { Exercise, ExplainMode } from '@/data/types';
import { dayKey, uid } from '@/lib/dates';
import { initialState, type Activity, type AppState, type ChatMessage, type LearningSetup, type SavedItem } from './types';

const STORAGE_KEY = 'coruja:v1';

const hashPassword = (password: string, salt: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);

type Updater = (s: AppState) => AppState;

function pushActivity(s: AppState, a: Omit<Activity, 'id' | 'at'>): AppState {
  const entry: Activity = { ...a, id: uid(), at: Date.now() };
  return { ...s, activity: [entry, ...s.activity].slice(0, 60) };
}

function markStudyDay(s: AppState): AppState {
  const today = dayKey();
  return s.studyDays.includes(today) ? s : { ...s, studyDays: [...s.studyDays, today].slice(-400) };
}

function useAppStore() {
  const [state, setState] = useState<AppState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setState({ ...initialState, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  // Salvamento automático do progresso.
  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
    }, 400);
  }, [state, hydrated]);

  const update = useCallback((fn: Updater) => setState(fn), []);

  const actions = useMemo(
    () => ({
      completeOnboarding: () => update((s) => ({ ...s, onboarded: true })),

      async signUp(name: string, email: string, password: string): Promise<string | null> {
        const salt = uid();
        const passwordHash = await hashPassword(password, salt);
        update((s) => ({ ...s, user: { name: name.trim(), email: email.trim().toLowerCase(), guest: false, passwordHash, salt, createdAt: Date.now() } }));
        return null;
      },

      async signIn(email: string, password: string, current: AppState['user']): Promise<string | null> {
        if (!current || current.guest || current.email !== email.trim().toLowerCase()) {
          return 'Não encontramos uma conta com esse e-mail neste aparelho.';
        }
        const hash = await hashPassword(password, current.salt ?? '');
        if (hash !== current.passwordHash) return 'Senha incorreta. Confira e tente de novo.';
        return null;
      },

      continueAsGuest: (name: string) =>
        update((s) => ({ ...s, user: { name: name.trim() || 'Estudante', email: '', guest: true, createdAt: Date.now() } })),

      updateName: (name: string) => update((s) => (s.user ? { ...s, user: { ...s.user, name } } : s)),

      saveSetup: (setup: LearningSetup, mode: ExplainMode) =>
        update((s) => ({ ...s, setup, mode, dailyGoalMinutes: setup.minutesPerDay })),

      setMode: (mode: ExplainMode) => update((s) => ({ ...s, mode })),
      setDailyGoal: (m: number) => update((s) => ({ ...s, dailyGoalMinutes: m })),
      setTextScale: (v: number) => update((s) => ({ ...s, textScale: v })),
      setReminders: (enabled: boolean, hour?: number) =>
        update((s) => ({ ...s, remindersEnabled: enabled, reminderHour: hour ?? s.reminderHour })),

      openLesson: (topicId: string, title: string) =>
        update((s) => {
          const exists = s.topicProgress[topicId];
          const next: AppState = {
            ...s,
            lastTopicId: topicId,
            topicProgress: exists ? s.topicProgress : { ...s.topicProgress, [topicId]: { sectionsSeen: [], lastSection: 0, completed: false, updatedAt: Date.now() } },
          };
          const recent = s.activity[0];
          if (recent && recent.topicId === topicId && recent.type === 'aula' && Date.now() - recent.at < 30 * 60000) return next;
          return pushActivity(next, { type: 'aula', topicId, label: `Abriu a aula ${title}` });
        }),

      markSection: (topicId: string, key: string, index: number) =>
        update((s) => {
          const p = s.topicProgress[topicId] ?? { sectionsSeen: [], lastSection: 0, completed: false, updatedAt: Date.now() };
          const seen = p.sectionsSeen.includes(key) ? p.sectionsSeen : [...p.sectionsSeen, key];
          return { ...s, topicProgress: { ...s.topicProgress, [topicId]: { ...p, sectionsSeen: seen, lastSection: index, updatedAt: Date.now() } } };
        }),

      completeLesson: (topicId: string, title: string) =>
        update((s) => {
          const p = s.topicProgress[topicId];
          if (p?.completed) return s;
          const next: AppState = {
            ...s,
            xp: s.xp + 20,
            topicProgress: { ...s.topicProgress, [topicId]: { sectionsSeen: p?.sectionsSeen ?? [], lastSection: p?.lastSection ?? 0, completed: true, updatedAt: Date.now() } },
          };
          return markStudyDay(pushActivity(next, { type: 'conclusao', topicId, label: `Concluiu a aula ${title}` }));
        }),

      recordAttempt: (ex: Exercise, topicId: string, answer: string, correct: boolean, hintsUsed: number) =>
        update((s) => {
          const prev = s.attempts[ex.id];
          const tries = (prev?.tries ?? 0) + 1;
          const firstTryCorrect = prev ? prev.firstTryCorrect : correct;
          let xp = s.xp;
          if (correct && !prev?.correct) xp += tries === 1 ? 15 : 8;
          let errorBook = s.errorBook;
          if (!correct) {
            const open = errorBook.find((e) => e.exerciseId === ex.id && !e.resolved);
            errorBook = open
              ? errorBook.map((e) => (e === open ? { ...e, answer, at: Date.now() } : e))
              : [{ id: uid(), exerciseId: ex.id, topicId, answer, at: Date.now(), resolved: false }, ...errorBook];
          } else {
            errorBook = errorBook.map((e) => (e.exerciseId === ex.id && !e.resolved ? { ...e, resolved: true } : e));
          }
          const next: AppState = {
            ...s,
            xp,
            errorBook,
            attempts: {
              ...s.attempts,
              [ex.id]: { topicId, tries, correct: correct || !!prev?.correct, firstTryCorrect, hintsUsed: Math.max(hintsUsed, prev?.hintsUsed ?? 0), lastAnswer: answer, at: Date.now() },
            },
          };
          return markStudyDay(next);
        }),

      logActivity: (a: Omit<Activity, 'id' | 'at'>) => update((s) => pushActivity(s, a)),

      toggleFavorite: (topicId: string) =>
        update((s) => ({ ...s, favorites: s.favorites.includes(topicId) ? s.favorites.filter((f) => f !== topicId) : [...s.favorites, topicId] })),

      setNote: (topicId: string, text: string) =>
        update((s) => {
          const notes = { ...s.notes };
          if (text.trim()) notes[topicId] = text;
          else delete notes[topicId];
          return { ...s, notes };
        }),

      toggleSaved: (item: Omit<SavedItem, 'id' | 'at'>) =>
        update((s) => {
          const existing = s.saved.find((x) => x.kind === item.kind && x.text === item.text);
          if (existing) return { ...s, saved: s.saved.filter((x) => x !== existing) };
          return { ...s, saved: [{ ...item, id: uid(), at: Date.now() }, ...s.saved] };
        }),

      addChat: (key: string, msg: Omit<ChatMessage, 'id' | 'at'>) =>
        update((s) => {
          const list = s.chats[key] ?? [];
          const next = { ...s, chats: { ...s.chats, [key]: [...list, { ...msg, id: uid(), at: Date.now() }].slice(-80) } };
          return msg.role === 'user' ? markStudyDay(next) : next;
        }),

      clearChat: (key: string) =>
        update((s) => {
          const chats = { ...s.chats };
          delete chats[key];
          return { ...s, chats };
        }),

      addMinutes: (minutes: number) =>
        update((s) => {
          const k = dayKey();
          return markStudyDay({ ...s, minutesByDay: { ...s.minutesByDay, [k]: (s.minutesByDay[k] ?? 0) + minutes } });
        }),

      addReport: (text: string, topicId?: string) =>
        update((s) => ({ ...s, reports: [{ id: uid(), topicId, text, at: Date.now() }, ...s.reports] })),

      signOut: () => update((s) => ({ ...s, user: null })),

      async resetAll() {
        await AsyncStorage.removeItem(STORAGE_KEY);
        setState(initialState);
      },
    }),
    [update],
  );

  return { state, hydrated, actions };
}

type Store = ReturnType<typeof useAppStore>;
const AppContext = createContext<Store | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const store = useAppStore();
  return <AppContext.Provider value={store}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp precisa estar dentro de AppProvider');
  return ctx;
}

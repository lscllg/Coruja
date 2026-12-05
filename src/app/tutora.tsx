// Tutora IA — chat com a coruja (seção 4.12).
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Owl } from '@/components/Owl';
import { Chip, IconButton, TopBar, tap } from '@/components/ui';
import { getDiscipline, getTopic, topics } from '@/data/catalog';
import { askTutor, QUICK_ACTIONS, tutorIsConnected, type QuickAction } from '@/lib/tutor';
import { useApp } from '@/store/AppContext';
import type { ChatMessage } from '@/store/types';
import { colors, fonts, radius, space, type } from '@/theme';

const sourceLabel = { conteudo: 'Conteúdo validado da aula', ia: 'Resposta gerada por IA — confira', sistema: 'Coruja' } as const;

export default function Tutora() {
  const { topicId, trecho } = useLocalSearchParams<{ topicId?: string; trecho?: string }>();
  const [currentTopic, setCurrentTopic] = useState<string | undefined>(topicId);
  const topic = getTopic(currentTopic);
  const key = topic?.id ?? 'geral';
  const { state, actions } = useApp();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const messages = state.chats[key] ?? [];

  useEffect(() => {
    if (messages.length) return;
    const intro = topic
      ? `Oi! Estamos em "${topic.title}"${trecho ? `, na parte de ${trecho}` : ''}. Pode perguntar o que quiser, ou usar uma das opções abaixo.`
      : 'Oi! Sou a Coruja. Me diga o assunto que está estudando ou abra uma aula para eu usar o conteúdo dela como contexto.';
    actions.addChat(key, { role: 'owl', text: intro, source: 'sistema' });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
  }, [messages.length, busy]);

  const send = async (opts: { text?: string; action?: QuickAction }) => {
    const userText = opts.action ? QUICK_ACTIONS.find((a) => a.key === opts.action)!.label : (opts.text ?? '').trim();
    if (!userText || busy) return;
    setText('');
    const history = messages;
    actions.addChat(key, { role: 'user', text: userText });
    if (!history.some((m) => m.role === 'user')) actions.logActivity({ type: 'tutora', topicId: topic?.id, label: `Conversou com a coruja${topic ? ` sobre ${topic.title}` : ''}` });
    setBusy(true);
    try {
      const reply = await askTutor({ state, topicId: topic?.id, history, text: opts.text, action: opts.action });
      actions.addChat(key, { role: 'owl', text: reply.text, source: reply.source });
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={{ paddingTop: insets.top + space.sm, paddingHorizontal: space.lg, paddingBottom: space.sm, gap: space.sm, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <TopBar
          title="Coruja"
          subtitle={topic ? `${getDiscipline(topic.disciplineId)?.title} · ${topic.title}` : 'Conversa geral'}
          right={<IconButton icon="trash-outline" label="Limpar conversa" onPress={() => actions.clearChat(key)} />}
        />
        <View style={s.modeRow}>
          <View style={[s.dot, { backgroundColor: tutorIsConnected ? colors.success : colors.warning }]} />
          <Text style={type.caption}>{tutorIsConnected ? 'Conectada a um modelo de IA' : 'Modo offline: respostas a partir do conteúdo das aulas'}</Text>
        </View>
        {!topic && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
            {topics.map((t) => (
              <Chip key={t.id} label={t.title} onPress={() => setCurrentTopic(t.id)} />
            ))}
          </ScrollView>
        )}
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: space.lg, gap: space.md }}
        renderItem={({ item }) => <Bubble msg={item} topicId={topic?.id} />}
        ListFooterComponent={
          busy ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: space.sm }}>
              <Owl size={32} mood="pensando" />
              <ActivityIndicator color={colors.accent} />
            </View>
          ) : undefined
        }
      />

      <View style={[s.composer, { paddingBottom: insets.bottom + space.sm }]}>
        {topic && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingBottom: space.sm }} keyboardShouldPersistTaps="handled">
            {QUICK_ACTIONS.map((a) => (
              <Chip key={a.key} label={a.label} onPress={() => send({ action: a.key })} />
            ))}
          </ScrollView>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: space.sm }}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={topic ? 'Pergunte sobre esta aula...' : 'Qual assunto você está estudando?'}
            placeholderTextColor="rgba(185,174,191,0.6)"
            multiline
            style={s.input}
            accessibilityLabel="Mensagem para a coruja"
          />
          <Pressable
            onPress={() => {
              tap();
              send({ text });
            }}
            disabled={!text.trim() || busy}
            accessibilityRole="button"
            accessibilityLabel="Enviar"
            style={[s.send, (!text.trim() || busy) && { opacity: 0.4 }]}
          >
            <Ionicons name="arrow-up" size={20} color="#fff" />
          </Pressable>
        </View>
        {topic && (
          <Pressable onPress={() => router.push(`/aula/${topic.id}`)} style={{ alignSelf: 'center', marginTop: 6 }}>
            <Text style={[type.caption, { color: colors.accent }]}>Voltar para a aula</Text>
          </Pressable>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

function Bubble({ msg, topicId }: { msg: ChatMessage; topicId?: string }) {
  const { state, actions } = useApp();
  const mine = msg.role === 'user';
  const saved = state.saved.some((x) => x.kind === 'mensagem' && x.text === msg.text);
  if (mine)
    return (
      <View style={[s.bubble, s.mine]}>
        <Text style={[type.body, { color: '#fff', fontSize: 15 }]}>{msg.text}</Text>
      </View>
    );
  return (
    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
      <Owl size={32} mood="explicando" />
      <View style={[s.bubble, s.owl]}>
        <Text style={[type.body, { fontSize: 15, lineHeight: 23 }]} selectable>
          {msg.text}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
          <Text style={[type.caption, { color: msg.source === 'ia' ? colors.warning : colors.textMuted, fontSize: 11 }]}>{sourceLabel[msg.source ?? 'sistema']}</Text>
          {msg.source !== 'sistema' && (
            <Pressable onPress={() => actions.toggleSaved({ kind: 'mensagem', text: msg.text, topicId })} hitSlop={8} accessibilityLabel={saved ? 'Remover da biblioteca' : 'Salvar na biblioteca'}>
              <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={16} color={saved ? colors.accent : colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  modeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  bubble: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: radius.md, maxWidth: '88%' },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  owl: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderTopLeftRadius: 4 },
  composer: { paddingHorizontal: space.lg, paddingTop: space.sm, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  input: { flex: 1, minHeight: 46, maxHeight: 120, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 12, color: colors.text, fontFamily: fonts.regular, fontSize: 15 },
  send: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});

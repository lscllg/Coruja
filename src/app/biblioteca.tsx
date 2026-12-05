// Favoritos e biblioteca pessoal (seção 4.18).
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { FormulaCard } from '@/components/Blocks';
import { Owl } from '@/components/Owl';
import { Card, Chip, Screen, TopBar } from '@/components/ui';
import { disciplines, getDiscipline, getTopic, normalize } from '@/data/catalog';
import { relativeTime } from '@/lib/dates';
import { useApp } from '@/store/AppContext';
import { colors, fonts, radius, space, type } from '@/theme';

type Tab = 'aulas' | 'formulas' | 'notas' | 'conversas';

export default function Biblioteca() {
  const { state, actions } = useApp();
  const [tab, setTab] = useState<Tab>('aulas');
  const [disc, setDisc] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const match = (topicId: string | undefined, text: string) => {
    const t = getTopic(topicId);
    if (disc && t?.disciplineId !== disc) return false;
    return !query.trim() || normalize(`${text} ${t?.title ?? ''}`).includes(normalize(query));
  };

  const favs = state.favorites.filter((id) => match(id, getTopic(id)?.title ?? ''));
  const formulas = state.saved.filter((s) => s.kind === 'formula' && match(s.topicId, s.text));
  const notes = Object.entries(state.notes).filter(([id, text]) => match(id, text));
  const msgs = state.saved.filter((s) => s.kind === 'mensagem' && match(s.topicId, s.text));

  const empty = (msg: string) => (
    <View style={{ alignItems: 'center', gap: space.md, paddingVertical: space.xl }}>
      <Owl size={80} mood="pensando" />
      <Text style={[type.bodyMuted, { textAlign: 'center' }]}>{msg}</Text>
    </View>
  );

  return (
    <Screen>
      <TopBar title="Biblioteca" subtitle="Seus materiais" />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 }}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Buscar na biblioteca" placeholderTextColor="rgba(185,174,191,0.6)" style={{ flex: 1, color: colors.text, fontFamily: fonts.regular, fontSize: 15, paddingVertical: 12 }} accessibilityLabel="Buscar na biblioteca" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        <Chip label={`Aulas (${state.favorites.length})`} selected={tab === 'aulas'} onPress={() => setTab('aulas')} />
        <Chip label={`Fórmulas (${state.saved.filter((s) => s.kind === 'formula').length})`} selected={tab === 'formulas'} onPress={() => setTab('formulas')} />
        <Chip label={`Anotações (${Object.keys(state.notes).length})`} selected={tab === 'notas'} onPress={() => setTab('notas')} />
        <Chip label={`Conversas (${state.saved.filter((s) => s.kind === 'mensagem').length})`} selected={tab === 'conversas'} onPress={() => setTab('conversas')} />
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
        <Chip label="Todas as disciplinas" selected={!disc} onPress={() => setDisc(null)} />
        {disciplines.filter((d) => d.available).map((d) => (
          <Chip key={d.id} label={d.title} selected={disc === d.id} onPress={() => setDisc(disc === d.id ? null : d.id)} />
        ))}
      </ScrollView>

      {tab === 'aulas' &&
        (favs.length
          ? favs.map((id) => {
              const t = getTopic(id)!;
              return (
                <Card key={id} onPress={() => router.push(`/aula/${id}`)} accessibilityLabel={t.title}>
                  <Text style={type.subtitle}>{t.title}</Text>
                  <Text style={type.caption}>{getDiscipline(t.disciplineId)?.title}</Text>
                </Card>
              );
            })
          : empty('Toque no coração dentro de uma aula para guardá-la aqui.'))}

      {tab === 'formulas' &&
        (formulas.length
          ? formulas.map((f) => (
              <View key={f.id} style={{ gap: 4 }}>
                <Text style={type.caption}>{getTopic(f.topicId)?.title}</Text>
                <FormulaCard expr={f.text} topicId={f.topicId} />
              </View>
            ))
          : empty('Toque na estrela ao lado de uma fórmula para salvá-la.'))}

      {tab === 'notas' &&
        (notes.length
          ? notes.map(([id, text]) => (
              <Card key={id} onPress={() => router.push(`/aula/${id}`)} accessibilityLabel={`Anotação de ${getTopic(id)?.title}`}>
                <Text style={type.label}>{getTopic(id)?.title}</Text>
                <Text style={type.body}>{text}</Text>
              </Card>
            ))
          : empty('Suas anotações das aulas aparecem aqui.'))}

      {tab === 'conversas' &&
        (msgs.length
          ? msgs.map((m) => (
              <Card key={m.id}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={type.label}>{getTopic(m.topicId)?.title ?? 'Conversa geral'}</Text>
                  <Pressable onPress={() => actions.toggleSaved({ kind: 'mensagem', text: m.text, topicId: m.topicId })} hitSlop={8} accessibilityLabel="Remover">
                    <Ionicons name="close" size={18} color={colors.textMuted} />
                  </Pressable>
                </View>
                <Text style={type.body}>{m.text}</Text>
                <Text style={type.caption}>{relativeTime(m.at)}</Text>
              </Card>
            ))
          : empty('Salve respostas importantes da coruja tocando no marcador da mensagem.'))}
    </Screen>
  );
}

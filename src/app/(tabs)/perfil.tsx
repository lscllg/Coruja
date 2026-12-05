// Perfil, preferências, configurações e ajuda (seções 4.19 e 4.20).
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';

import { Owl } from '@/components/Owl';
import { Button, Card, Chip, Divider, Screen, Segmented, SectionTitle, tap, type IconName } from '@/components/ui';
import { disciplines } from '@/data/catalog';
import type { ExplainMode } from '@/data/types';
import { useApp } from '@/store/AppContext';
import { colors, fonts, radius, space, type } from '@/theme';

const goalLabel = { prova: 'Preparar para prova', reforco: 'Reforçar a base', continua: 'Aprender continuamente', projeto: 'Aplicar em um projeto' };
const levelLabel = { iniciante: 'Iniciante', intermediario: 'Intermediário', avancado: 'Avançado' };

export default function Perfil() {
  const { state, actions } = useApp();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(state.user?.name ?? '');
  const [help, setHelp] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [sent, setSent] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const subjects = (state.setup?.subjects ?? []).map((id) => disciplines.find((d) => d.id === id)?.title).filter(Boolean);

  return (
    <Screen>
      <Text style={type.display} accessibilityRole="header">Perfil</Text>

      <Card elevated>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Owl size={64} mood="neutra" />
          <View style={{ flex: 1, gap: 2 }}>
            {editing ? (
              <TextInput value={name} onChangeText={setName} style={{ color: colors.text, fontFamily: fonts.semibold, fontSize: 20, borderBottomWidth: 1, borderBottomColor: colors.accent, paddingVertical: 4 }} autoFocus accessibilityLabel="Nome" />
            ) : (
              <Text style={type.title}>{state.user?.name}</Text>
            )}
            <Text style={type.caption}>{state.user?.guest ? 'Visitante · progresso salvo neste aparelho' : state.user?.email}</Text>
          </View>
          <Button
            compact
            variant="secondary"
            label={editing ? 'Salvar' : 'Editar'}
            onPress={() => {
              if (editing && name.trim()) actions.updateName(name.trim());
              setEditing(!editing);
            }}
          />
        </View>
        {state.setup && (
          <View style={{ gap: 4, marginTop: space.sm }}>
            <Text style={type.caption}>Objetivo: {goalLabel[state.setup.goal]} · Nível declarado: {levelLabel[state.setup.level]}</Text>
            <Text style={type.caption}>Disciplinas prioritárias: {subjects.join(', ') || '—'}</Text>
          </View>
        )}
        <Button compact variant="ghost" label="Refazer configuração de aprendizagem" icon="options-outline" onPress={() => router.push('/setup')} />
      </Card>

      <SectionTitle title="Preferências de aprendizagem" />
      <Card>
        <Text style={type.label}>Explicação padrão</Text>
        <Segmented<ExplainMode>
          value={state.mode}
          onChange={actions.setMode}
          options={[
            { value: 'didatico', label: 'Didático' },
            { value: 'tecnico', label: 'Técnico' },
            { value: 'integrado', label: 'Integrado' },
          ]}
        />
        <Text style={[type.label, { marginTop: space.sm }]}>Meta diária</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {[15, 30, 45, 60, 90].map((m) => (
            <Chip key={m} label={`${m} min`} selected={state.dailyGoalMinutes === m} onPress={() => actions.setDailyGoal(m)} />
          ))}
        </View>
      </Card>

      <SectionTitle title="Acessibilidade e aparência" />
      <Card>
        <Text style={type.label}>Tamanho do texto das aulas</Text>
        <Segmented<string>
          value={String(state.textScale)}
          onChange={(v) => actions.setTextScale(Number(v))}
          options={[
            { value: '0.9', label: 'Menor' },
            { value: '1', label: 'Padrão' },
            { value: '1.15', label: 'Maior' },
            { value: '1.3', label: 'Grande' },
          ]}
        />
        <Row icon="moon-outline" label="Tema" value="Escuro" />
        <Row icon="language-outline" label="Idioma" value="Português (Brasil)" />
      </Card>

      <SectionTitle title="Notificações" />
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <Ionicons name="notifications-outline" size={20} color={colors.accent} />
          <View style={{ flex: 1 }}>
            <Text style={type.body}>Lembrete diário de estudo</Text>
            <Text style={type.caption}>Preferência salva. O envio de lembretes será ativado em uma próxima versão.</Text>
          </View>
          <Switch value={state.remindersEnabled} onValueChange={(v) => actions.setReminders(v)} trackColor={{ true: colors.primary, false: colors.elevated }} thumbColor={colors.text} />
        </View>
        {state.remindersEnabled && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
            {[8, 12, 19, 21].map((h) => (
              <Chip key={h} label={`${h}h`} selected={state.reminderHour === h} onPress={() => actions.setReminders(true, h)} />
            ))}
          </View>
        )}
      </Card>

      <SectionTitle title="Sua biblioteca" />
      <Card>
        <Row icon="albums-outline" label="Favoritos, fórmulas e anotações" onPress={() => router.push('/biblioteca')} />
        <Divider />
        <Row icon="bookmark-outline" label="Caderno de erros" onPress={() => router.push('/revisao')} />
      </Card>

      <SectionTitle title="Ajuda" />
      <Card>
        <Row icon="help-circle-outline" label="Central de ajuda" onPress={() => setHelp(!help)} />
        {help && (
          <View style={{ gap: space.sm, paddingVertical: space.sm }}>
            <Faq q="Como funciona o domínio de um tópico?" a="Ele é calculado só pelos exercícios: todas as questões respondidas, pelo menos 75% de pontuação e nenhum erro em aberto. Abrir a aula não conta como domínio." />
            <Faq q="A coruja usa inteligência artificial?" a="No modo offline, ela responde apenas com o conteúdo validado das aulas. Quando conectada a um servidor de IA, as respostas geradas aparecem marcadas para você conferir." />
            <Faq q="Onde ficam meus dados?" a="Nesta versão, tudo fica salvo apenas neste aparelho. Nada é enviado para servidores, exceto as mensagens à coruja quando ela estiver conectada a uma IA." />
          </View>
        )}
        <Divider />
        <View style={{ gap: space.sm, paddingTop: space.sm }}>
          <Text style={type.label}>Enviar feedback ou reportar conteúdo incorreto</Text>
          {sent ? (
            <Text style={[type.body, { color: colors.success }]}>Obrigado! Seu feedback foi registrado.</Text>
          ) : (
            <>
              <TextInput value={feedback} onChangeText={setFeedback} placeholder="Conte o que podemos melhorar" placeholderTextColor="rgba(185,174,191,0.6)" multiline style={{ minHeight: 80, color: colors.text, fontFamily: fonts.regular, fontSize: 15, backgroundColor: colors.bg, borderRadius: radius.sm, padding: space.md, textAlignVertical: 'top' }} accessibilityLabel="Feedback" />
              <Button
                compact
                label="Enviar"
                disabled={!feedback.trim()}
                onPress={() => {
                  actions.addReport(feedback.trim());
                  setSent(true);
                }}
              />
            </>
          )}
        </View>
      </Card>

      <SectionTitle title="Conta e privacidade" />
      <Card>
        <Row
          icon="log-out-outline"
          label="Sair"
          onPress={() => {
            actions.signOut();
            router.replace('/auth');
          }}
        />
        <Divider />
        {confirmReset ? (
          <View style={{ gap: space.sm, paddingTop: space.sm }}>
            <Text style={type.body}>Apagar a conta local e todo o progresso? Isso não pode ser desfeito.</Text>
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Button compact variant="secondary" label="Cancelar" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
              <Button
                compact
                variant="danger"
                label="Apagar tudo"
                onPress={async () => {
                  await actions.resetAll();
                  router.replace('/onboarding');
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        ) : (
          <Row icon="trash-outline" label="Apagar conta e dados" danger onPress={() => setConfirmReset(true)} />
        )}
      </Card>
      <Text style={[type.caption, { textAlign: 'center' }]}>Coruja 1.0.0 · Termos e privacidade: em breve</Text>
    </Screen>
  );
}

function Row({ icon, label, value, onPress, danger }: { icon: IconName; label: string; value?: string; onPress?: () => void; danger?: boolean }) {
  const content = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 10, minHeight: 44 }}>
      <Ionicons name={icon} size={20} color={danger ? colors.feedback : colors.accent} />
      <Text style={[type.body, { flex: 1 }, danger && { color: colors.feedback }]}>{label}</Text>
      {value ? <Text style={type.label}>{value}</Text> : null}
      {onPress ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      accessibilityRole="button"
    >
      {content}
    </Pressable>
  );
}

function Faq({ q, a }: { q: string; a: string }) {
  return (
    <View style={{ gap: 2 }}>
      <Text style={[type.body, { fontFamily: fonts.medium, fontSize: 15 }]}>{q}</Text>
      <Text style={type.bodyMuted}>{a}</Text>
    </View>
  );
}

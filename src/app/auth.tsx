import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';

import { Owl } from '@/components/Owl';
import { Button, Card, Field, Screen, Segmented } from '@/components/ui';
import { useApp } from '@/store/AppContext';
import { colors, space, type } from '@/theme';

type Mode = 'cadastro' | 'entrar' | 'visitante';

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim());

export default function Auth() {
  const { state, actions } = useApp();
  const [mode, setMode] = useState<Mode>(state.user && !state.user.guest ? 'entrar' : 'cadastro');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [showRecovery, setShowRecovery] = useState(false);

  const goNext = () => router.replace(state.setup ? '/(tabs)' : '/setup');

  const submit = async () => {
    const e: Record<string, string> = {};
    if (mode !== 'entrar' && !name.trim()) e.name = 'Como podemos te chamar?';
    if (mode !== 'visitante') {
      if (!emailOk(email)) e.email = 'Digite um e-mail válido, como nome@exemplo.com.';
      if (password.length < 6) e.password = 'A senha precisa ter pelo menos 6 caracteres.';
    }
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      if (mode === 'visitante') {
        actions.continueAsGuest(name);
        goNext();
      } else if (mode === 'cadastro') {
        await actions.signUp(name, email, password);
        goNext();
      } else {
        const err = await actions.signIn(email, password, state.user);
        if (err) setErrors({ form: err });
        else goNext();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={['top', 'bottom']}>
        <View style={{ alignItems: 'center', gap: space.sm, marginTop: space.lg }}>
          <Owl size={92} mood="incentivando" />
          <Text style={type.display}>{mode === 'entrar' ? 'Que bom te ver' : 'Vamos começar'}</Text>
          <Text style={[type.bodyMuted, { textAlign: 'center' }]}>
            {mode === 'entrar' ? 'Entre para continuar de onde parou.' : 'Crie sua conta para salvar seu progresso.'}
          </Text>
        </View>

        <Segmented<Mode>
          value={mode}
          onChange={(m) => {
            setMode(m);
            setErrors({});
          }}
          options={[
            { value: 'cadastro', label: 'Criar conta' },
            { value: 'entrar', label: 'Entrar' },
            { value: 'visitante', label: 'Visitante' },
          ]}
        />

        <View style={{ gap: space.md }}>
          {mode !== 'entrar' && <Field label="Nome" value={name} onChangeText={setName} placeholder="Seu nome" autoComplete="name" error={errors.name} returnKeyType="next" />}
          {mode !== 'visitante' && (
            <>
              <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="nome@exemplo.com" keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={errors.email} />
              <Field label="Senha" value={password} onChangeText={setPassword} placeholder="Mínimo de 6 caracteres" secureTextEntry autoComplete={mode === 'cadastro' ? 'new-password' : 'password'} error={errors.password} onSubmitEditing={submit} />
            </>
          )}
          {errors.form ? <Text style={[type.label, { color: colors.feedback }]}>{errors.form}</Text> : null}
          <Button label={mode === 'cadastro' ? 'Criar conta' : mode === 'entrar' ? 'Entrar' : 'Continuar como visitante'} onPress={submit} loading={loading} />
          {mode === 'entrar' && <Button label="Esqueci minha senha" variant="ghost" compact onPress={() => setShowRecovery((v) => !v)} />}
        </View>

        {showRecovery && mode === 'entrar' && (
          <Card>
            <Text style={type.subtitle}>Recuperar acesso</Text>
            <Text style={type.bodyMuted}>
              Nesta versão, a conta fica salva só neste aparelho, então não há como enviar um e-mail de recuperação. Você pode apagar a conta local e criar outra — o progresso salvo também será apagado.
            </Text>
            <Button
              label="Apagar conta local e recomeçar"
              variant="danger"
              onPress={async () => {
                await actions.resetAll();
                router.replace('/onboarding');
              }}
            />
          </Card>
        )}

        <Text style={[type.caption, { textAlign: 'center' }]}>
          {mode === 'visitante'
            ? 'Como visitante, seu progresso fica salvo neste aparelho. Você pode criar uma conta depois.'
            : 'Sua conta e seu progresso ficam salvos neste aparelho. A sincronização entre dispositivos chega com o servidor. Login com Google e Apple: em breve.'}
        </Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}

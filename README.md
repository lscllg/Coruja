# Coruja — Plataforma Inteligente de Estudos

**App de estudos para engenharia com uma tutora de IA que não inventa fórmulas.**

App mobile (iOS e Android) feito com **Expo SDK 58 + React Native + Expo Router + TypeScript**. Cada aula tem uma camada didática e outra técnica, exercícios com correção que mostra *onde* o raciocínio desviou, revisão espaçada dos erros e uma tutora (a coruja) que responde primeiro com o conteúdo validado e só usa IA quando conectada, sempre marcando o que foi gerado por IA.

**Por que fiz:** no curso de Engenharia de Controle e Automação (IFSP Suzano) eu queria um material que explicasse o mesmo assunto de jeitos diferentes e que me mostrasse em que passo eu errei, não só se a resposta final estava certa.

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org) 20 ou mais recente.

```bash
cd Coruja
npm install
npx expo start
```

- **No celular:** instale o app **Expo Go** (Play Store / App Store) e escaneie o QR code que aparece no terminal. Celular e computador precisam estar na mesma rede Wi-Fi.
- **No navegador:** aperte `w` no terminal.
- Se o QR code não conectar (rede da faculdade, por exemplo), use `npx expo start --tunnel`.

## O que já está pronto (MVP — Prioridade 1 e parte da 2)

| Área | Telas |
|---|---|
| Entrada | Abertura animada, onboarding (3 telas), cadastro / login / visitante, configuração inicial de aprendizagem |
| Abas | Início, Conteúdos, **Estudar** (botão central), Progresso, Perfil |
| Estudo | Página da disciplina, aula com 9 seções e alternância **Didático / Técnico / Integrado**, exemplo resolvido ("explicar de outro jeito" e "resolução mais técnica"), visualizações (gráfico de função, vetores, matrizes, teste de mesa) |
| Prática | Exercícios objetivos e numéricos, dicas graduais, correção que aponta **onde** o raciocínio desviou, sugestão de pré-requisito, verificação de domínio |
| Coruja | Chat contextual com opções rápidas (mais simples, mais técnico, exemplo, exercício, onde errei, pergunta socrática) |
| Acompanhamento | Meta diária, sequência de dias, XP e nível, gráfico semanal, taxa de acerto por disciplina, domínio por assunto, histórico, conquistas |
| Revisão | Caderno de erros com revisão espaçada, biblioteca (aulas favoritas, fórmulas salvas, anotações, respostas da coruja) |
| Ajustes | Modo de explicação padrão, meta diária, tamanho do texto, lembretes (preferência), feedback e reporte de conteúdo, apagar dados |

**Conteúdo:** 9 aulas completas, com camadas didática e técnica, exemplo resolvido, erros comuns, resumo e 4 exercícios cada:
- Cálculo: Limites e continuidade · Derivada · Regras de derivação
- Álgebra Linear: Vetores · Matrizes · Sistemas lineares e escalonamento
- Python: Variáveis e tipos · Condicionais · Laços de repetição

As demais disciplinas do documento (Geometria Analítica, Eletrônica, Comandos elétricos, CLP etc.) já aparecem no catálogo, com todos os tópicos listados como "em breve".

**Domínio** é calculado só pelos exercícios: todas as questões respondidas, pelo menos 75% de pontuação (acertar de primeira vale mais) e nenhum erro em aberto.

## A tutora (coruja)

Por padrão ela roda em **modo offline**: responde apenas com o conteúdo validado das aulas e diz quando não sabe — não inventa fórmulas.

Para conectar a um modelo de IA de verdade:

1. Publique a Edge Function em `supabase/functions/coruja-tutor` (instruções no topo do arquivo). A chave da API fica no servidor, nunca no app.
2. Copie `.env.example` para `.env` e preencha `EXPO_PUBLIC_TUTOR_URL`.
3. Reinicie o `npx expo start`.

As respostas geradas pela IA aparecem marcadas como "Resposta gerada por IA — confira", separadas do conteúdo validado.

## Estrutura

```
src/
  app/            telas (cada arquivo é uma rota do Expo Router)
    (tabs)/       Início, Conteúdos, Estudar, Progresso, Perfil
    aula/[id]     aula
    exercicios/   exercícios e correção
    disciplina/   página da disciplina
    tutora, revisao, biblioteca, onboarding, auth, setup
  components/     Owl (mascote em SVG), ui, Blocks (texto/fórmulas/código), Visuals
  data/           catálogo e conteúdo das aulas (topics/*.ts)
  lib/            progresso e domínio, tutora, datas
  store/          estado global com salvamento automático (AsyncStorage)
  theme/          paleta, tipografia e espaçamentos da seção 7
supabase/functions/coruja-tutor   servidor opcional da IA
```

Para adicionar uma aula nova, crie o objeto em `src/data/topics/` seguindo o tipo `Topic` e coloque o id dela no módulo certo em `src/data/catalog.ts`.

## Limitações desta versão

- Conta e progresso ficam **só no aparelho** (sem sincronização; recuperação de senha por e-mail exige servidor).
- Fórmulas usam texto Unicode em fonte monoespaçada, não LaTeX renderizado.
- Lembretes: a preferência é salva, mas as notificações ainda não são enviadas.
- Laboratório (calculadoras, plotador, simuladores, Ladder, Python executável) é Prioridade 3 e ainda não existe.
- Login com Google/Apple, tema claro e versão web ficam para depois.
- Ícones do app e da tela de abertura ainda são os padrões do Expo (`assets/`).

## Publicar a versão web (Vercel)

O projeto já está configurado (`vercel.json`): a Vercel instala as dependências, gera a versão web e publica.

```bash
npm run deploy:web
```

Na primeira vez, o comando pede login na Vercel pelo navegador e faz algumas perguntas sobre o projeto (aceite as sugestões). No iPhone, abra o link no Safari → Compartilhar → **Adicionar à Tela de Início**.

## Tecnologias

TypeScript · React Native · Expo (SDK 58) · Expo Router · AsyncStorage · Supabase Edge Functions · Vercel

## Comandos úteis

```bash
npx tsc --noEmit         # checagem de tipos
npx expo-doctor          # diagnóstico de dependências
npx expo start --clear   # limpa o cache se algo estranho acontecer
```


## Autora

**Luísa Callegari**, estudante de Engenharia de Controle e Automação no IFSP Suzano · [LinkedIn](https://www.linkedin.com/in/lu%C3%ADsa-callegari)

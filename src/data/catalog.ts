import type { Area, Discipline, Topic } from './types';
import { calculoTopics } from './topics/calculo';
import { algebraTopics } from './topics/algebra';
import { pythonTopics } from './topics/python';

export const areas: Area[] = [
  { id: 'matematica', title: 'Matemática e conteúdos analíticos', icon: 'calculator-outline', priority: true },
  { id: 'programacao', title: 'Programação', icon: 'code-slash-outline' },
  { id: 'eletronica', title: 'Eletrônica', icon: 'hardware-chip-outline' },
  { id: 'comandos', title: 'Acionamentos e comandos elétricos', icon: 'flash-outline' },
  { id: 'clp', title: 'CLP e automação industrial', icon: 'git-network-outline' },
];

export const disciplines: Discipline[] = [
  {
    id: 'calculo', areaId: 'matematica', title: 'Cálculo', short: 'Limites, derivadas e integrais', icon: 'trending-up-outline', available: true,
    description: 'Estude como as grandezas variam e se acumulam. Do conceito de limite até as aplicações de derivadas, sempre ligando a teoria a circuitos e sistemas físicos.',
    modules: [
      { id: 'calc-m1', title: 'Fundamentos', topicIds: ['calc-limites'], upcoming: ['Funções e revisão de pré-cálculo'] },
      { id: 'calc-m2', title: 'Derivadas', topicIds: ['calc-derivada', 'calc-regras'], upcoming: ['Aplicações de derivadas'] },
      { id: 'calc-m3', title: 'Integrais', topicIds: [], upcoming: ['Integrais definidas e indefinidas', 'Técnicas de integração', 'Aplicações de integrais'] },
      { id: 'calc-m4', title: 'Expansões', topicIds: [], upcoming: ['Sequências e séries', 'Cálculo multivariável'] },
    ],
  },
  {
    id: 'algebra', areaId: 'matematica', title: 'Álgebra Linear', short: 'Vetores, matrizes e sistemas', icon: 'grid-outline', available: true,
    description: 'Vetores, matrizes e sistemas lineares: a linguagem de circuitos com várias malhas, de transformações e de modelos de controle.',
    modules: [
      { id: 'alg-m1', title: 'Vetores e matrizes', topicIds: ['alg-vetores', 'alg-matrizes'], upcoming: [] },
      { id: 'alg-m2', title: 'Sistemas lineares', topicIds: ['alg-sistemas'], upcoming: ['Determinantes'] },
      { id: 'alg-m3', title: 'Espaços vetoriais', topicIds: [], upcoming: ['Espaços vetoriais e subespaços', 'Independência linear e bases', 'Transformações lineares', 'Autovalores e autovetores'] },
    ],
  },
  {
    id: 'geometria', areaId: 'matematica', title: 'Geometria Analítica', short: 'Retas, planos e cônicas', icon: 'shapes-outline', available: false,
    description: 'Coordenadas, distâncias, retas, planos, circunferências e cônicas.',
    modules: [{ id: 'geo-m1', title: 'Conteúdo em preparação', topicIds: [], upcoming: ['Plano cartesiano e coordenadas', 'Distância entre pontos e ponto médio', 'Vetores no plano e no espaço', 'Retas e planos', 'Ângulos e posições relativas', 'Circunferência', 'Cônicas', 'Superfícies e quádricas'] }],
  },
  {
    id: 'python', areaId: 'programacao', title: 'Python', short: 'Da sintaxe aos projetos', icon: 'logo-python', available: true,
    description: 'Programação em Python com foco em engenharia: lógica, dados de sensores, cálculos numéricos e automação de tarefas.',
    modules: [
      { id: 'py-m1', title: 'Fundamentos', topicIds: ['py-variaveis', 'py-condicionais', 'py-lacos'], upcoming: ['Operadores'] },
      { id: 'py-m2', title: 'Estruturas de dados e funções', topicIds: [], upcoming: ['Listas, tuplas e dicionários', 'Funções', 'Manipulação de arquivos'] },
      { id: 'py-m3', title: 'Python para engenharia', topicIds: [], upcoming: ['Bibliotecas úteis para engenharia', 'NumPy e cálculos numéricos', 'Matplotlib e visualização de dados', 'Pequenos projetos aplicados'] },
    ],
  },
  {
    id: 'prog-eng', areaId: 'programacao', title: 'Programação aplicada à engenharia', short: 'Algoritmos e automação', icon: 'construct-outline', available: false,
    description: 'Lógica, algoritmos e resolução computacional de problemas de engenharia.',
    modules: [{ id: 'pe-m1', title: 'Conteúdo em preparação', topicIds: [], upcoming: ['Lógica de programação', 'Algoritmos', 'Resolução computacional de problemas matemáticos', 'Leitura e tratamento de dados', 'Automação de tarefas', 'Integração entre software e sistemas físicos'] }],
  },
  {
    id: 'eletronica', areaId: 'eletronica', title: 'Eletrônica', short: 'Circuitos, semicondutores e amp-ops', icon: 'hardware-chip-outline', available: false,
    description: 'Das leis fundamentais aos amplificadores operacionais e à leitura de datasheets.',
    modules: [{ id: 'el-m1', title: 'Conteúdo em preparação', topicIds: [], upcoming: ['Grandezas elétricas e unidades', 'Lei de Ohm', 'Leis de Kirchhoff', 'Circuitos em corrente contínua', 'Associação de resistores', 'Análise nodal e de malhas', 'Capacitores e indutores', 'Circuitos em corrente alternada', 'Diodos', 'Transistores', 'Amplificadores operacionais', 'Eletrônica analógica e digital', 'Interpretação de esquemas e datasheets'] }],
  },
  {
    id: 'comandos', areaId: 'comandos', title: 'Comandos elétricos', short: 'Contatores, partidas e diagramas', icon: 'flash-outline', available: false,
    description: 'Componentes, diagramas de força e comando, partidas de motores e intertravamentos.',
    modules: [{ id: 'ce-m1', title: 'Conteúdo em preparação', topicIds: [], upcoming: ['Componentes de comandos elétricos', 'Contatores, relés e dispositivos de proteção', 'Diagramas de força e comando', 'Partida direta', 'Reversão de motores', 'Partida estrela-triângulo', 'Temporizadores e relés auxiliares', 'Intertravamentos', 'Leitura e interpretação de diagramas', 'Segurança e boas práticas de montagem'] }],
  },
  {
    id: 'clp', areaId: 'clp', title: 'CLP e automação', short: 'Ladder, I/O e sequenciamento', icon: 'git-network-outline', available: false,
    description: 'Arquitetura de CLPs, lógica Ladder, temporizadores, contadores e projetos práticos.',
    modules: [{ id: 'clp-m1', title: 'Conteúdo em preparação', topicIds: [], upcoming: ['Conceitos de automação', 'Arquitetura de um CLP', 'Entradas e saídas digitais e analógicas', 'Ciclo de varredura', 'Lógica Ladder', 'Temporizadores e contadores', 'Memórias e funções lógicas', 'Sequenciamento', 'Sensores e atuadores', 'Comunicação industrial', 'Projetos práticos e simulações'] }],
  },
];

export const topics: Topic[] = [...calculoTopics, ...algebraTopics, ...pythonTopics];

const topicMap = new Map(topics.map((t) => [t.id, t]));
const disciplineMap = new Map(disciplines.map((d) => [d.id, d]));

export const getTopic = (id?: string | null) => (id ? topicMap.get(id) : undefined);
export const getDiscipline = (id?: string | null) => (id ? disciplineMap.get(id) : undefined);
export const topicsOf = (disciplineId: string) => topics.filter((t) => t.disciplineId === disciplineId);
export const allExercises = topics.flatMap((t) => t.exercises.map((e) => ({ ...e, topicId: t.id })));
export const findExercise = (id: string) => allExercises.find((e) => e.id === id);

/** Ordem recomendada dentro de cada disciplina (sequência dos módulos). */
export const orderedTopicIds = disciplines.flatMap((d) => d.modules.flatMap((m) => m.topicIds));

/** Busca global por título, palavra-chave, fórmula ou disciplina. */
export function searchTopics(query: string): Topic[] {
  const q = normalize(query);
  if (!q) return [];
  return topics.filter((t) => {
    const d = getDiscipline(t.disciplineId);
    const hay = normalize([t.title, d?.title, ...t.keywords, ...t.summary.formulas, t.overview.what].join(' '));
    return q.split(/\s+/).every((w) => hay.includes(w));
  });
}

export function normalize(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
}

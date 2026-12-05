import { Platform } from 'react-native';

// Identidade visual do Coruja — paleta, tipografia e espaçamentos (seção 7 do documento).

export const colors = {
  bg: '#160D1C', // fundo principal: ameixa quase preto
  surface: '#241323', // cards
  elevated: '#301A35', // superfícies elevadas
  primary: '#7846D8', // roxo principal
  accent: '#B78AFF', // lilás de destaque
  feedback: '#F07896', // rosa de feedback
  text: '#F7F2FA',
  textMuted: '#B9AEBF',
  success: '#70C9A0',
  warning: '#F2C66D',
  border: 'rgba(183, 138, 255, 0.14)',
  borderStrong: 'rgba(183, 138, 255, 0.32)',
  overlay: 'rgba(22, 13, 28, 0.85)',
};

export const gradients = {
  primary: ['#7846D8', '#B78AFF'] as const,
  splash: ['#160D1C', '#2A1340', '#160D1C'] as const,
  card: ['#301A35', '#241323'] as const,
  success: ['#4FA882', '#70C9A0'] as const,
};

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
  // Fórmulas: fonte monoespaçada do sistema para alinhar símbolos e índices.
  math: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'monospace' }),
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 10, md: 16, lg: 22, pill: 999 };

export const type = {
  display: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, color: colors.text },
  title: { fontFamily: fonts.semibold, fontSize: 22, lineHeight: 28, color: colors.text },
  subtitle: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 23, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 25, color: colors.text },
  bodyMuted: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23, color: colors.textMuted },
  label: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: colors.textMuted },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 16, color: colors.textMuted },
};

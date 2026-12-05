import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { colors, fonts, gradients, radius, space, type } from '@/theme';
import type { MasteryStatus } from '@/lib/progress';
import { masteryLabel } from '@/lib/progress';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];

export const tap = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

/** Tela com fundo, área segura e rolagem. */
export function Screen({
  children,
  scroll = true,
  padded = true,
  edges = ['top'],
  contentStyle,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  edges?: ('top' | 'bottom')[];
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const pad: ViewStyle = {
    paddingTop: edges.includes('top') ? insets.top + space.md : 0,
    paddingBottom: (edges.includes('bottom') ? insets.bottom : 0) + space.xxl,
    paddingHorizontal: padded ? space.lg : 0,
  };
  if (!scroll) return <View style={[styles.screen, pad, contentStyle]}>{children}</View>;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[pad, { gap: space.lg }, contentStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      {children}
    </ScrollView>
  );
}

/** Cabeçalho com voltar, título e ações à direita. */
export function TopBar({ title, subtitle, right, onBack }: { title?: string; subtitle?: string; right?: React.ReactNode; onBack?: () => void }) {
  return (
    <View style={styles.topBar}>
      <IconButton icon="chevron-back" label="Voltar" onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))} />
      <View style={{ flex: 1 }}>
        {subtitle ? <Text style={type.caption} numberOfLines={1}>{subtitle}</Text> : null}
        {title ? <Text style={[type.subtitle]} numberOfLines={1}>{title}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function IconButton({ icon, label, onPress, active, size = 22, color }: { icon: IconName; label: string; onPress: () => void; active?: boolean; size?: number; color?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.iconBtn, active && { backgroundColor: colors.elevated, borderColor: colors.borderStrong }, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icon} size={size} color={color ?? (active ? colors.accent : colors.text)} />
    </Pressable>
  );
}

export function Card({ children, style, onPress, elevated, accessibilityLabel }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; elevated?: boolean; accessibilityLabel?: string }) {
  const base = [styles.card, elevated && { backgroundColor: colors.elevated }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [base, pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] }]}
    >
      {children}
    </Pressable>
  );
}

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  style,
  compact,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  compact?: boolean;
}) {
  const inactive = disabled || loading;
  const fg = variant === 'primary' ? '#FFFFFF' : variant === 'danger' ? colors.feedback : colors.text;
  const content = (
    <View style={[styles.btnInner, compact && { paddingVertical: 10, paddingHorizontal: 14 }]}>
      {loading ? <ActivityIndicator color={fg} /> : icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
      <Text style={[styles.btnLabel, { color: fg }, compact && { fontSize: 14 }]}>{label}</Text>
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      disabled={inactive}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.btn,
        variant === 'secondary' && { backgroundColor: colors.elevated, borderColor: colors.borderStrong, borderWidth: 1 },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        variant === 'danger' && { backgroundColor: 'rgba(240,120,150,0.12)', borderColor: 'rgba(240,120,150,0.4)', borderWidth: 1 },
        inactive && { opacity: 0.45 },
        pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {variant === 'primary' ? (
        <LinearGradient colors={gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: radius.md }}>
          {content}
        </LinearGradient>
      ) : (
        content
      )}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: !!selected }}
      onPress={
        onPress
          ? () => {
              tap();
              onPress();
            }
          : undefined
      }
      style={({ pressed }) => [styles.chip, selected && styles.chipOn, pressed && { opacity: 0.8 }]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? colors.text : colors.textMuted} /> : null}
      <Text style={[styles.chipText, selected && { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segment} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              tap();
              onChange(o.value);
            }}
            style={[styles.segmentItem, on && styles.segmentOn]}
          >
            <Text style={[styles.segmentText, on && { color: colors.text }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ProgressBar({ value, height = 8, color }: { value: number; height?: number; color?: readonly [string, string] }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: 'rgba(183,138,255,0.12)', overflow: 'hidden' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}>
      <LinearGradient colors={color ?? gradients.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${pct * 100}%`, height: '100%', borderRadius: height }} />
    </View>
  );
}

export function ProgressRing({ value, size = 64, stroke = 7, children, color = colors.accent }: { value: number; size?: number; stroke?: number; children?: React.ReactNode; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(183,138,255,0.14)" strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - pct)}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={type.subtitle} accessibilityRole="header">{title}</Text>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={8} accessibilityRole="button">
          <Text style={[type.label, { color: colors.accent }]}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        placeholderTextColor="rgba(185,174,191,0.6)"
        accessibilityLabel={label}
        {...props}
        style={[styles.input, error ? { borderColor: colors.feedback } : null, props.style]}
      />
      {error ? <Text style={[type.caption, { color: colors.feedback }]}>{error}</Text> : null}
    </View>
  );
}

const masteryColor: Record<MasteryStatus, string> = {
  novo: colors.textMuted,
  estudando: colors.accent,
  praticando: colors.warning,
  revisar: colors.feedback,
  dominado: colors.success,
};

export function MasteryBadge({ status }: { status: MasteryStatus }) {
  const c = masteryColor[status];
  return (
    <View style={[styles.badge, { borderColor: c + '55', backgroundColor: c + '18' }]}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: c }} />
      <Text style={[type.caption, { color: c, fontFamily: fonts.medium }]}>{masteryLabel[status]}</Text>
    </View>
  );
}

export function Pill({ text, icon, tone = 'muted' }: { text: string; icon?: IconName; tone?: 'muted' | 'accent' | 'warning' | 'success' | 'feedback' }) {
  const c = tone === 'muted' ? colors.textMuted : tone === 'accent' ? colors.accent : tone === 'warning' ? colors.warning : tone === 'success' ? colors.success : colors.feedback;
  return (
    <View style={styles.pill}>
      {icon ? <Ionicons name={icon} size={12} color={c} /> : null}
      <Text style={[type.caption, { color: c }]}>{text}</Text>
    </View>
  );
}

export function IconCircle({ icon, size = 40, tint = colors.accent }: { icon: IconName; size?: number; tint?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: 'rgba(120,70,216,0.22)', alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={size * 0.5} color={tint} />
    </View>
  );
}

export function Divider() {
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
}

export function T({ children, style, scale = 1, ...rest }: React.ComponentProps<typeof Text> & { scale?: number; style?: StyleProp<TextStyle> }) {
  const flat = StyleSheet.flatten([type.body, style]) as TextStyle;
  return (
    <Text {...rest} style={[flat, { fontSize: (flat.fontSize ?? 16) * scale, lineHeight: (flat.lineHeight ?? 24) * scale }]}>
      {children}
    </Text>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 44 },
  iconBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: colors.border, gap: space.sm },
  btn: { borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.primary },
  btnInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 15, paddingHorizontal: 20, minHeight: 48 },
  btnLabel: { fontFamily: fonts.semibold, fontSize: 16 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, minHeight: 36 },
  chipOn: { backgroundColor: 'rgba(120,70,216,0.35)', borderColor: colors.accent },
  chipText: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  segment: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.md, padding: 4, borderWidth: 1, borderColor: colors.border },
  segmentItem: { flex: 1, paddingVertical: 9, alignItems: 'center', borderRadius: radius.sm, minHeight: 36, justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.primary },
  segmentText: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 13, color: colors.text, fontFamily: fonts.regular, fontSize: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, borderWidth: 1 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: 'rgba(183,138,255,0.08)' },
});

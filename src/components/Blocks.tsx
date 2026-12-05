import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Block } from '@/data/types';
import { useApp } from '@/store/AppContext';
import { colors, fonts, radius, space, type } from '@/theme';
import { T, tap } from './ui';

const calloutStyle = {
  info: { icon: 'information-circle-outline', color: colors.accent, label: 'Nota' },
  tip: { icon: 'bulb-outline', color: colors.warning, label: 'Dica' },
  warning: { icon: 'alert-circle-outline', color: colors.feedback, label: 'Atenção' },
  engineering: { icon: 'construct-outline', color: colors.success, label: 'Na engenharia' },
} as const;

export function FormulaCard({ expr, legend, conditions, topicId, scale = 1 }: { expr: string; legend?: { sym: string; meaning: string }[]; conditions?: string; topicId?: string; scale?: number }) {
  const { state, actions } = useApp();
  const saved = state.saved.some((s) => s.kind === 'formula' && s.text === expr);
  return (
    <View style={s.formula}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
          <Text style={[s.formulaText, { fontSize: 16 * scale, lineHeight: 24 * scale }]} accessibilityLabel={`Fórmula: ${expr}`}>
            {expr}
          </Text>
        </ScrollView>
        <Pressable
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={saved ? 'Remover fórmula dos favoritos' : 'Salvar fórmula nos favoritos'}
          onPress={() => {
            tap();
            actions.toggleSaved({ kind: 'formula', text: expr, topicId });
          }}
        >
          <Ionicons name={saved ? 'star' : 'star-outline'} size={18} color={saved ? colors.warning : colors.textMuted} />
        </Pressable>
      </View>
      {legend?.length ? (
        <View style={{ gap: 4, marginTop: 6 }}>
          {legend.map((l) => (
            <View key={l.sym} style={{ flexDirection: 'row', gap: 8 }}>
              <Text style={[s.sym, { fontSize: 13 * scale }]}>{l.sym}</Text>
              <Text style={[type.caption, { flex: 1, fontSize: 13 * scale, lineHeight: 18 * scale }]}>{l.meaning}</Text>
            </View>
          ))}
        </View>
      ) : null}
      {conditions ? (
        <Text style={[type.caption, { marginTop: 6, color: colors.warning, fontSize: 12 * scale, lineHeight: 17 * scale }]}>Condições de uso: {conditions}</Text>
      ) : null}
    </View>
  );
}

export function CodeCard({ code, output }: { code: string; output?: string }) {
  return (
    <View style={s.code}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <Text style={s.codeText}>{code}</Text>
      </ScrollView>
      {output !== undefined ? (
        <View style={s.output}>
          <Text style={[type.caption, { color: colors.success }]}>Saída</Text>
          <Text style={[s.codeText, { color: colors.textMuted }]}>{output}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function Blocks({ blocks, topicId }: { blocks: Block[]; topicId?: string }) {
  const { state } = useApp();
  const scale = state.textScale;
  return (
    <View style={{ gap: space.md }}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'text':
            return <T key={i} scale={scale}>{b.text}</T>;
          case 'formula':
            return <FormulaCard key={i} expr={b.expr} legend={b.legend} conditions={b.conditions} topicId={topicId} scale={scale} />;
          case 'list':
            return (
              <View key={i} style={{ gap: 6 }}>
                {b.items.map((it, j) => (
                  <View key={j} style={{ flexDirection: 'row', gap: 10 }}>
                    <Text style={{ color: colors.accent, fontSize: 16 * scale, lineHeight: 25 * scale }}>•</Text>
                    <T scale={scale} style={{ flex: 1 }}>{it}</T>
                  </View>
                ))}
              </View>
            );
          case 'callout': {
            const c = calloutStyle[b.tone];
            return (
              <View key={i} style={[s.callout, { borderLeftColor: c.color }]}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name={c.icon} size={16} color={c.color} />
                  <Text style={[type.label, { color: c.color }]}>{b.title ?? c.label}</Text>
                </View>
                <T scale={scale} style={{ fontSize: 15, lineHeight: 23 }}>{b.text}</T>
              </View>
            );
          }
          case 'code':
            return <CodeCard key={i} code={b.code} output={b.output} />;
        }
      })}
    </View>
  );
}

const mono = fonts.math;

const s = StyleSheet.create({
  formula: { backgroundColor: colors.elevated, borderRadius: radius.md, padding: space.md, borderWidth: 1, borderColor: colors.borderStrong },
  formulaText: { fontFamily: mono, color: colors.text },
  sym: { fontFamily: mono, color: colors.accent, minWidth: 64 },
  callout: { backgroundColor: colors.surface, borderRadius: radius.sm, padding: space.md, borderLeftWidth: 3, gap: 6 },
  code: { backgroundColor: '#100914', borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  codeText: { fontFamily: mono, color: '#E8DDF5', fontSize: 14, lineHeight: 21, padding: space.md },
  output: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 6, paddingHorizontal: space.md, backgroundColor: 'rgba(112,201,160,0.05)' },
});

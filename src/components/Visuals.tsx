// Visualizações das aulas: gráfico de função, vetores, matrizes passo a passo e teste de mesa.

import { useState } from 'react';
import { LayoutChangeEvent, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';

import type { Visual } from '@/data/types';
import { colors, fonts, radius, space, type } from '@/theme';
import { CodeCard } from './Blocks';

function useWidth(initial = 320) {
  const [w, setW] = useState(initial);
  return { w, onLayout: (e: LayoutChangeEvent) => setW(Math.max(220, e.nativeEvent.layout.width)) };
}

function FunctionPlot({ v }: { v: Extract<Visual, { kind: 'plot' }> }) {
  const { w, onLayout } = useWidth();
  const h = Math.round(w * 0.72);
  const pad = 26;
  const [x0, x1] = v.xRange;
  const [y0, y1] = v.yRange;
  const sx = (x: number) => pad + ((x - x0) / (x1 - x0)) * (w - 2 * pad);
  const sy = (y: number) => h - pad - ((y - y0) / (y1 - y0)) * (h - 2 * pad);

  const N = 160;
  let d = '';
  let pen = false;
  for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N;
    const y = v.f(x);
    if (!Number.isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) {
      pen = false;
      continue;
    }
    d += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)} ${sy(y).toFixed(1)} `;
    pen = true;
  }

  const ticksX: number[] = [];
  for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) ticksX.push(x);
  const ticksY: number[] = [];
  for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) ticksY.push(y);

  let tangent: string | null = null;
  if (v.tangentAt) {
    const { x, slope } = v.tangentAt;
    const y = v.f(x);
    const span = (x1 - x0) * 0.35;
    tangent = `M${sx(x - span)} ${sy(y - slope * span)} L${sx(x + span)} ${sy(y + slope * span)}`;
  }

  return (
    <View onLayout={onLayout}>
      <Svg width={w} height={h} accessibilityLabel={`Gráfico: ${v.title}`}>
        {ticksX.map((x) => (
          <Line key={`gx${x}`} x1={sx(x)} x2={sx(x)} y1={pad} y2={h - pad} stroke="rgba(183,138,255,0.08)" />
        ))}
        {ticksY.map((y) => (
          <Line key={`gy${y}`} y1={sy(y)} y2={sy(y)} x1={pad} x2={w - pad} stroke="rgba(183,138,255,0.08)" />
        ))}
        {x0 <= 0 && x1 >= 0 && <Line x1={sx(0)} x2={sx(0)} y1={pad} y2={h - pad} stroke={colors.textMuted} strokeOpacity={0.5} />}
        {y0 <= 0 && y1 >= 0 && <Line y1={sy(0)} y2={sy(0)} x1={pad} x2={w - pad} stroke={colors.textMuted} strokeOpacity={0.5} />}
        {ticksX.filter((x) => x !== 0).map((x) => (
          <SvgText key={`tx${x}`} x={sx(x)} y={Math.min(h - 8, Math.max(pad, sy(0)) + 14)} fill={colors.textMuted} fontSize={10} textAnchor="middle">
            {x}
          </SvgText>
        ))}
        {ticksY.filter((y) => y !== 0).map((y) => (
          <SvgText key={`ty${y}`} x={Math.max(10, Math.min(w - pad, sx(0)) - 6)} y={sy(y) + 3} fill={colors.textMuted} fontSize={10} textAnchor="end">
            {y}
          </SvgText>
        ))}
        <Path d={d} stroke={colors.accent} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {tangent && v.tangentAt && (
          <G>
            <Path d={tangent} stroke={colors.feedback} strokeWidth={2} strokeDasharray="6 5" />
            <Circle cx={sx(v.tangentAt.x)} cy={sy(v.f(v.tangentAt.x))} r={5} fill={colors.feedback} />
          </G>
        )}
        {v.holeAt && <Circle cx={sx(v.holeAt.x)} cy={sy(v.holeAt.y)} r={5.5} fill={colors.bg} stroke={colors.feedback} strokeWidth={2.5} />}
      </Svg>
      <View style={st.legend}>
        <LegendDot color={colors.accent} label={v.label ?? 'f(x)'} />
        {v.tangentAt && <LegendDot color={colors.feedback} label={`tangente (inclinação ${String(v.tangentAt.slope).replace('.', ',')})`} />}
        {v.holeAt && <LegendDot color={colors.feedback} label={`ponto não definido (${v.holeAt.x}, ${v.holeAt.y})`} hollow />}
      </View>
    </View>
  );
}

function LegendDot({ color, label, hollow }: { color: string; label: string; hollow?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: hollow ? 'transparent' : color, borderWidth: hollow ? 2 : 0, borderColor: color }} />
      <Text style={type.caption}>{label}</Text>
    </View>
  );
}

const vecColor = { primary: colors.accent, accent: colors.accent, feedback: colors.feedback, success: colors.success };

function VectorPlot({ v }: { v: Extract<Visual, { kind: 'vectors' }> }) {
  const { w, onLayout } = useWidth();
  const h = w * 0.8;
  const pad = 24;
  const R = v.range;
  const unit = Math.min((w - 2 * pad) / (R + 1), (h - 2 * pad) / (R + 1));
  const ox = pad + unit * 0.5;
  const oy = h - pad - unit * 0.5;
  const X = (x: number) => ox + x * unit;
  const Y = (y: number) => oy - y * unit;

  return (
    <View onLayout={onLayout}>
      <Svg width={w} height={h} accessibilityLabel={`Diagrama de vetores: ${v.title}`}>
        {Array.from({ length: R + 1 }, (_, i) => (
          <G key={i}>
            <Line x1={X(i)} x2={X(i)} y1={Y(0)} y2={Y(R)} stroke="rgba(183,138,255,0.08)" />
            <Line y1={Y(i)} y2={Y(i)} x1={X(0)} x2={X(R)} stroke="rgba(183,138,255,0.08)" />
            {i > 0 && (
              <SvgText x={X(i)} y={Y(0) + 14} fontSize={10} fill={colors.textMuted} textAnchor="middle">
                {i}
              </SvgText>
            )}
            {i > 0 && (
              <SvgText x={X(0) - 8} y={Y(i) + 3} fontSize={10} fill={colors.textMuted} textAnchor="end">
                {i}
              </SvgText>
            )}
          </G>
        ))}
        <Line x1={X(0)} x2={X(R)} y1={Y(0)} y2={Y(0)} stroke={colors.textMuted} strokeOpacity={0.6} />
        <Line x1={X(0)} x2={X(0)} y1={Y(0)} y2={Y(R)} stroke={colors.textMuted} strokeOpacity={0.6} />
        {v.vectors.map((vec) => {
          const [fx, fy] = vec.from ?? [0, 0];
          const x1 = X(fx), y1 = Y(fy), x2 = X(fx + vec.x), y2 = Y(fy + vec.y);
          const ang = Math.atan2(y2 - y1, x2 - x1);
          const a = 11;
          const p1 = `${x2},${y2}`;
          const p2 = `${x2 - a * Math.cos(ang - 0.4)},${y2 - a * Math.sin(ang - 0.4)}`;
          const p3 = `${x2 - a * Math.cos(ang + 0.4)},${y2 - a * Math.sin(ang + 0.4)}`;
          const c = vecColor[vec.color];
          return (
            <G key={vec.label}>
              <Line x1={x1} y1={y1} x2={x2 - 6 * Math.cos(ang)} y2={y2 - 6 * Math.sin(ang)} stroke={c} strokeWidth={3} strokeLinecap="round" />
              <Polygon points={`${p1} ${p2} ${p3}`} fill={c} />
              <SvgText x={(x1 + x2) / 2 + 8} y={(y1 + y2) / 2 - 8} fill={c} fontSize={13} fontWeight="bold">
                {vec.label}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    </View>
  );
}

function MatrixSteps({ v }: { v: Extract<Visual, { kind: 'matrix' }> }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md, paddingVertical: 4 }}>
      {v.steps.map((step, i) => (
        <View key={i} style={{ gap: 6, alignItems: 'center' }}>
          <Text style={[type.caption, { color: colors.accent }]}>{step.label}</Text>
          <View style={st.matrix}>
            {step.rows.map((row, r) => (
              <View key={r} style={{ flexDirection: 'row', gap: 10 }}>
                {row.map((cell, c) => (
                  <Text key={c} style={st.cell}>
                    {cell}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function TraceTable({ v }: { v: Extract<Visual, { kind: 'trace' }> }) {
  return (
    <View style={{ gap: space.md }}>
      <CodeCard code={v.code} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={st.table}>
          <View style={[st.tr, { backgroundColor: colors.elevated }]}>
            {v.headers.map((hd) => (
              <Text key={hd} style={[st.td, st.th]}>
                {hd}
              </Text>
            ))}
          </View>
          {v.rows.map((row, i) => (
            <View key={i} style={st.tr}>
              {row.map((c, j) => (
                <Text key={j} style={st.td}>
                  {c}
                </Text>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

export function VisualView({ visual }: { visual: Visual }) {
  return (
    <View style={{ gap: space.md }}>
      <Text style={type.subtitle}>{visual.title}</Text>
      <View style={st.frame}>
        {visual.kind === 'plot' && <FunctionPlot v={visual} />}
        {visual.kind === 'vectors' && <VectorPlot v={visual} />}
        {visual.kind === 'matrix' && <MatrixSteps v={visual} />}
        {visual.kind === 'trace' && <TraceTable v={visual} />}
      </View>
      <Text style={type.bodyMuted}>{visual.caption}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  frame: { backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: space.sm },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 8, paddingBottom: 6 },
  matrix: { borderLeftWidth: 2, borderRightWidth: 2, borderColor: colors.accent, paddingHorizontal: 10, paddingVertical: 6, gap: 6, borderRadius: 4 },
  cell: { fontFamily: fonts.math, color: colors.text, fontSize: 14, minWidth: 28, textAlign: 'center' },
  table: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, overflow: 'hidden' },
  tr: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border },
  td: { width: 92, paddingVertical: 8, paddingHorizontal: 8, fontFamily: fonts.math, fontSize: 13, color: colors.text },
  th: { fontFamily: fonts.semibold, color: colors.accent },
});

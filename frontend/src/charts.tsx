import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { s } from './ui';
import { C } from './theme';

type Point = { label: string; value: number };

export function LineChart({ data, yMax, unit = '', reference }: { data: Point[]; yMax: number; unit?: string; reference?: { value: number; label: string } }) {
  const [width, setWidth] = useState(0);
  const height = 220;
  const m = { top: 24, right: 24, bottom: 28, left: 44 };
  const w = Math.max(width, data.length * 70 + m.left + m.right);
  const plotW = Math.max(w - m.left - m.right, 40);
  const plotH = height - m.top - m.bottom;
  const top = yMax || 1;
  const y = (v: number) => m.top + plotH - (v / top) * plotH;
  const x = (i: number) => (data.length === 1 ? m.left + plotW / 2 : m.left + 12 + (i / (data.length - 1)) * (plotW - 24));
  const path = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join(' ');

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {width > 0 && (
        <ScrollView horizontal>
          <Svg width={w} height={height}>
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <Line key={f} x1={m.left} x2={m.left + plotW} y1={y(top * f)} y2={y(top * f)} stroke={C.line} />
            ))}
            {[0, 0.5, 1].map((f) => (
              <SvgText key={f} x={m.left - 8} y={y(top * f) + 4} fontSize={11} fill={C.muted} textAnchor="end">{`${Math.round(top * f)}${unit}`}</SvgText>
            ))}
            {reference && <Line x1={m.left} x2={m.left + plotW} y1={y(reference.value)} y2={y(reference.value)} stroke="#898781" strokeDasharray="4 4" />}
            {data.length > 1 && <Path d={path} stroke={C.brand} strokeWidth={2} fill="none" />}
            {data.map((d, i) => <Circle key={`c${i}`} cx={x(i)} cy={y(d.value)} r={4.5} fill={C.brand} />)}
            {data.map((d, i) => <SvgText key={`v${i}`} x={x(i)} y={y(d.value) - 9} fontSize={11} fontWeight="bold" fill={C.ink} textAnchor="middle">{`${d.value}${unit}`}</SvgText>)}
            {data.map((d, i) => <SvgText key={`l${i}`} x={x(i)} y={height - 8} fontSize={11} fill={C.muted} textAnchor="middle">{d.label}</SvgText>)}
          </Svg>
        </ScrollView>
      )}
      {reference && <Text style={s.muted}>Dashed line: {reference.label}</Text>}
    </View>
  );
}

export function BarCompare({ rows }: { rows: { key: number; label: string; planted: number; alive: number }[] }) {
  const max = Math.max(...rows.flatMap((r) => [r.planted, r.alive]), 1);
  const bar = (value: number, color: string) => (
    <View style={s.row}>
      <View style={{ height: 12, borderRadius: 4, width: `${(value / max) * 85}%`, backgroundColor: color }} />
      <Text style={{ fontSize: 12, fontWeight: '600', color: C.ink }}>{value}</Text>
    </View>
  );
  return (
    <View style={{ gap: 14 }}>
      <View style={s.row}>
        {[['Planted', '#8da79b'], ['Alive', C.brand]].map(([name, color]) => (
          <View key={name} style={s.row}>
            <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
            <Text style={s.muted}>{name}</Text>
          </View>
        ))}
      </View>
      {rows.map((r) => (
        <View key={r.key} style={{ gap: 3 }}>
          <Text style={s.strong}>{r.label}</Text>
          {bar(r.planted, '#8da79b')}
          {bar(r.alive, C.brand)}
        </View>
      ))}
    </View>
  );
}

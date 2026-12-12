import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Leaf, MapPin, Trophy } from 'lucide-react-native';
import { api } from '../../api';
import { Bar, Btn, ErrorText, PageHeader, s, Screen, StatusBadge } from '../../ui';

const MEDALS: Record<number, { bg: string; fg: string }> = {
  1: { bg: '#fff1bd', fg: '#966300' },
  2: { bg: '#e9edf0', fg: '#586671' },
  3: { bg: '#f4e3d6', fg: '#935326' },
};

function rankRows(rows: any[]) {
  const sorted = [...rows].sort((a, b) => {
    if (a.survival_rate === null && b.survival_rate === null) return a.name.localeCompare(b.name);
    if (a.survival_rate === null) return 1;
    if (b.survival_rate === null) return -1;
    return b.survival_rate - a.survival_rate;
  });
  let position = 0;
  let rank = 0;
  let previous: number | null = null;
  return sorted.map((row) => {
    if (row.survival_rate === null) return { ...row, rank: null };
    position += 1;
    if (row.survival_rate !== previous) { rank = position; previous = row.survival_rate; }
    return { ...row, rank };
  });
}

function Content() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [category, setCategory] = useState<'site' | 'species'>('site');

  useEffect(() => { api.get('summary.php').then(setData).catch((e) => setError(e.message)); }, []);

  const bySite = category === 'site';
  const rows: any[] = bySite ? data?.ranking ?? [] : rankRows(data?.by_species ?? []);

  return (
    <>
      <PageHeader icon={Trophy} tone="amber" title="Survival Ranking" subtitle={`${bySite ? 'Planting sites' : 'Species'} are ranked by survival rate, based on each planting's latest visit.`} />
      <View style={s.wrapRow}>
        <Btn icon={MapPin} ghost={!bySite} title="Survival by site" onPress={() => setCategory('site')} />
        <Btn icon={Leaf} ghost={bySite} title="Survival by species" onPress={() => setCategory('species')} />
      </View>
      <ErrorText message={error} />
      {!data && !error && <Text style={s.muted}>Loading…</Text>}
      {rows.map((r) => {
        const medal = MEDALS[r.rank] ?? { bg: '#eef6f3', fg: '#5d6d65' };
        const plantings = `${r.planted} planted in ${r.activities} ${r.activities === 1 ? 'planting' : 'plantings'}`;
        return (
          <View key={r.id} style={s.item}>
            <View style={s.row}>
              <View style={{ width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: medal.bg }}>
                <Text style={{ color: medal.fg, fontWeight: '700' }}>{r.rank === null ? '–' : `#${r.rank}`}</Text>
              </View>
              <Text style={[s.strong, { flex: 1 }]}>{r.name}</Text>
              {r.survival_rate !== null && <Text style={s.strong}>{r.survival_rate}%</Text>}
              <StatusBadge rate={r.survival_rate} />
            </View>
            <Bar rate={r.survival_rate} />
            <Text style={s.muted}>{r.rank === null ? `Not ranked yet: no visits. ${plantings}.` : `${r.alive}/${r.visited_planted} alive · ${plantings}`}</Text>
          </View>
        );
      })}
      {data && rows.length === 0 && <Text style={s.empty}>{bySite ? 'No sites yet.' : 'No species yet.'}</Text>}
    </>
  );
}

export default function SurvivalRanking() {
  return <Screen officerOnly><Content /></Screen>;
}

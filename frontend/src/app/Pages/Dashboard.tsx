import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { LayoutDashboard, Leaf, MapPin, Percent, Plus, Sprout, TriangleAlert, Trophy } from 'lucide-react-native';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { BarCompare, LineChart } from '../../charts';
import { HEALTHY_MIN, Tone } from '../../theme';
import { Bar, Btn, ErrorText, go, IconBox, PageHeader, s, Screen, StatusBadge } from '../../ui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function Stat({ icon, tone, label, value, rate }: { icon: any; tone: Tone; label: string; value: string | number; rate?: number | null }) {
  return (
    <View style={[s.card, { flexGrow: 1, flexBasis: 150, height: 176 }]}>
      <View style={s.row}><IconBox icon={icon} tone={tone} size={36} /><Text style={[s.muted, { flex: 1 }]}>{label}</Text></View>
      <Text style={[s.h2, { fontSize: 30 }]}>{value}</Text>
      {rate != null && <><Bar rate={rate} /><StatusBadge rate={rate} /></>}
    </View>
  );
}

function Content() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');

  useEffect(() => { api.get('summary.php').then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <ErrorText message={error} />;
  if (!data) return <Text style={s.muted}>Loading…</Text>;

  const topSites = [...data.by_site].sort((a: any, b: any) => b.planted - a.planted).slice(0, 5);
  const count = data.needs_monitoring_count;

  return (
    <>
      <PageHeader icon={LayoutDashboard} tone="green" title="Dashboard" subtitle={`Welcome back, ${user?.name}. Here is how your seedlings are doing.`} />
      <View style={s.wrapRow}>
        <Btn icon={Plus} title="Log Planting" onPress={() => go('/Pages/PlantingActivities')} />
        <Btn icon={Plus} title="Record Visit" onPress={() => go('/Pages/MonitoringVisits')} />
        <Btn ghost icon={Trophy} title="View Rankings" onPress={() => go('/Pages/SurvivalRanking')} />
      </View>
      <View style={s.wrapRow}>
        <Stat icon={Sprout} tone="green" label="Seedlings planted" value={data.planted} />
        <Stat icon={Leaf} tone="teal" label="Still alive" value={data.alive} />
        <Stat icon={Percent} tone="amber" label="Survival rate" value={data.survival_rate === null ? '—' : `${data.survival_rate}%`} rate={data.survival_rate} />
        <Stat icon={MapPin} tone="blue" label="Planting sites" value={data.sites} />
      </View>
      <Text style={s.muted}>{data.activities} plantings · {data.visits} visits. Survival is based on each planting&apos;s latest visit.</Text>

      {count > 0 && (
        <View style={[s.card, { backgroundColor: '#fff9e8', borderColor: '#f1dc9a' }]}>
          <View style={s.row}><TriangleAlert size={22} color="#9a6700" /><Text style={s.h3}>Needs monitoring</Text></View>
          <Text style={s.text}>{count} planting {count === 1 ? 'activity needs' : 'activities need'} a follow-up: never monitored or not visited in over 30 days.</Text>
          {data.needs_monitoring_plantings.map((p: any) => (
            <View key={p.id} style={{ borderTopWidth: 1, borderColor: '#f1dc9a', paddingTop: 8 }}>
              <Text style={s.text}><Text style={s.strong}>{p.species_name}</Text> at {p.site_name}</Text>
              <Text style={s.muted}>{p.last_visit_date ? `Last visited ${p.last_visit_date}` : 'Never monitored'} · Planted {p.date_planted}</Text>
            </View>
          ))}
          <Btn ghost title="Open visits" onPress={() => go('/Pages/MonitoringVisits')} />
        </View>
      )}

      {data.trend.length > 0 && (
        <View style={s.card}>
          <Text style={s.h3}>Survival over time</Text>
          <Text style={s.muted}>Alive ÷ planted across all visits made in each month.</Text>
          <LineChart
            data={data.trend.map((m: any) => ({ label: `${MONTHS[Number(m.month.slice(5, 7)) - 1]} ${m.month.slice(0, 4)}`, value: m.survival_rate ?? 0 }))}
            yMax={100}
            unit="%"
            reference={{ value: HEALTHY_MIN, label: `Healthy from ${HEALTHY_MIN}%` }}
          />
        </View>
      )}

      {topSites.length > 0 && (
        <View style={s.card}>
          <Text style={s.h3}>Planted vs. Surviving by Site</Text>
          <Text style={s.muted}>Top sites by seedlings planted, compared with seedlings alive at their latest visit.</Text>
          <BarCompare rows={topSites.map((t: any) => ({ key: t.id, label: t.name, planted: t.planted, alive: t.alive }))} />
        </View>
      )}
    </>
  );
}

export default function Dashboard() {
  return <Screen officerOnly><Content /></Screen>;
}

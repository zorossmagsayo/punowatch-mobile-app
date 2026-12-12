import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { History as HistoryIcon, RotateCcw, Trash2 } from 'lucide-react-native';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { C } from '../../theme';
import { Btn, confirmAction, ErrorText, Input, PageHeader, s, Screen } from '../../ui';

const ACTION_COLORS: Record<string, { bg: string; fg: string }> = {
  Add: { bg: '#e3f3ea', fg: '#1b6b3a' },
  Edit: { bg: '#e4eefb', fg: '#2456a6' },
  'Archive/Delete': { bg: '#fde7e5', fg: C.danger },
  Restore: { bg: '#fff4d6', fg: '#9a6700' },
};

function formatDate(value: string) {
  const date = new Date(String(value).replace(' ', 'T'));
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function Content() {
  const isOfficer = useAuth().user?.role === 'officer';
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [searchDate, setSearchDate] = useState('');

  const load = () => api.get('history.php')
    .then((d) => { setRows(d); setError(''); })
    .catch((e) => setError(e.message))
    .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  function act(row: any, action: 'restore' | 'permanent-delete') {
    const restore = action === 'restore';
    confirmAction(
      restore ? `Restore "${row.entity_label}"?` : `Permanently delete "${row.entity_label}"? This cannot be undone.`,
      restore ? 'Restore' : 'Delete',
      async () => {
        try { await api.post('history.php', { id: row.id, action }); await load(); }
        catch (e: any) { setError(e.message); }
      },
      !restore,
    );
  }

  const shown = searchDate ? rows.filter((r) => String(r.occurred_at ?? '').slice(0, 10) === searchDate.trim()) : rows;

  return (
    <>
      <PageHeader icon={HistoryIcon} tone="green" title="History" subtitle="A clear record of system changes, newest first." />
      {!loading && rows.length > 0 && (
        <View style={s.row}>
          <Input style={{ flex: 1 }} value={searchDate} onChangeText={setSearchDate} placeholder="Search by date (YYYY-MM-DD)" maxLength={10} />
          {!!searchDate && <Btn ghost title="Clear" onPress={() => setSearchDate('')} />}
        </View>
      )}
      <ErrorText message={error} />
      {loading && <Text style={s.muted}>Loading…</Text>}
      {!loading && rows.length === 0 && <Text style={s.empty}>No history yet.</Text>}
      {!loading && rows.length > 0 && shown.length === 0 && <Text style={s.empty}>No history on that date.</Text>}
      {shown.map((row) => {
        const color = ACTION_COLORS[row.action] ?? { bg: '#eceae4', fg: '#6b6a65' };
        const canManage = isOfficer && row.action === 'Archive/Delete' && Number(row.is_archived) === 1;
        return (
          <View key={row.id} style={s.item}>
            <View style={s.between}>
              <View style={[s.badge, { backgroundColor: color.bg }]}>
                <Text style={{ color: color.fg, fontSize: 12, fontWeight: '600' }}>{row.action}</Text>
              </View>
              <Text style={[s.muted, { fontSize: 12, flexShrink: 1, textAlign: 'right' }]}>{formatDate(row.occurred_at)}</Text>
            </View>
            <Text style={s.strong}>{row.entity_label}</Text>
            <Text style={s.muted}>{row.page_name} · changed by {row.user_name}</Text>
            {canManage && (
              <View style={s.wrapRow}>
                <Btn ghost icon={RotateCcw} title="Restore" onPress={() => act(row, 'restore')} />
                <Btn ghost danger icon={Trash2} title="Delete" onPress={() => act(row, 'permanent-delete')} />
              </View>
            )}
          </View>
        );
      })}
    </>
  );
}

export default function History() {
  return <Screen><Content /></Screen>;
}

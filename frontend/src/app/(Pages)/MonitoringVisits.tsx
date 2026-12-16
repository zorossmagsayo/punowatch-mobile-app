import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { CalendarCheck, Pencil, Plus, Save, Trash2, X } from 'lucide-react-native';
import { api } from '../../api';
import { useAuth } from '../../auth';
import { LineChart } from '../../charts';
import {
  Btn, confirmDelete, DateInput, ErrorText, IconBox, Input, Note, Notification, PageHeader,
  PhotoField, PhotoThumb, s, Screen, Select, StatusBadge,
} from '../../ui';

const empty = { activity_id: '', visit_date: '', alive_count: '', photo_path: '', notes: '' };
const noFilters = { search: '', activity_id: '', from: '', to: '' };
type Form = typeof empty;
type SetForm = (update: (v: Form) => Form) => void;
type Options = { value: number; label: string }[];

function Fields({ values, set, plantings, onBusy }: { values: Form; set: SetForm; plantings: Options; onBusy: (b: boolean) => void }) {
  const change = (key: keyof Form) => (value: string) => set((v) => ({ ...v, [key]: value }));
  return (
    <>
      <Select options={plantings} value={values.activity_id} onChange={change('activity_id')} placeholder="Choose a planting" />
      <DateInput value={values.visit_date} onChange={change('visit_date')} placeholder="Visit date" />
      <Input value={values.alive_count} onChangeText={change('alive_count')} placeholder="How many are still alive?" keyboardType="number-pad" />
      <Input value={values.notes} onChangeText={change('notes')} placeholder="Notes (optional)" />
      <PhotoField value={values.photo_path} onChange={change('photo_path')} onBusy={onBusy} />
    </>
  );
}

function Content() {
  const isOfficer = useAuth().user?.role === 'officer';
  const [visits, setVisits] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [form, setForm] = useState(empty);
  const [editForm, setEditForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [filters, setFilters] = useState(noFilters);
  const [error, setError] = useState('');
  const [editError, setEditError] = useState('');
  const [note, setNote] = useState<Note>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  async function load() {
    try {
      const [v, a] = await Promise.all([api.get('monitoring_visits.php'), api.get('planting_activities.php')]);
      setVisits(v); setActivities(a);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [v, a] = await Promise.all([api.get('monitoring_visits.php'), api.get('planting_activities.php')]);
        if (active) { setVisits(v); setActivities(a); }
      } catch (e: any) {
        if (active) setError(e.message);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  async function add() {
    try {
      setError(''); setNote(null);
      await api.post('monitoring_visits.php', form);
      setForm(empty);
      setNote({ type: 'success', message: 'Visit added successfully.' });
      load();
    } catch (e: any) { setError(e.message); }
  }

  async function saveEdit() {
    try {
      setEditError(''); setNote(null);
      await api.put(`monitoring_visits.php?id=${editingId}`, editForm);
      setEditingId(null);
      setNote({ type: 'success', message: 'Visit updated successfully.' });
      load();
    } catch (e: any) { setEditError(e.message); }
  }

  function startEdit(c: any) {
    setEditError('');
    setEditingId(c.id);
    setEditForm({
      activity_id: String(c.activity_id), visit_date: c.visit_date, alive_count: String(c.alive_count),
      photo_path: c.photo_path || '', notes: c.notes || '',
    });
  }

  function remove(c: any) {
    confirmDelete('Archive this visit? You can restore it from History.', async () => {
      try {
        setError(''); setNote(null);
        await api.del(`monitoring_visits.php?id=${c.id}`);
        setNote({ type: 'delete', message: `Visit for ${c.species_name} archived.` });
        load();
      } catch (e: any) { setError(e.message); }
    });
  }

  const plantings = activities.map((a) => ({
    value: a.id,
    label: `${a.species_name} at ${a.site_name} (${a.quantity_planted} planted ${a.date_planted})`,
  }));
  const shown = visits.filter((c) =>
    (filters.activity_id === '' || String(c.activity_id) === filters.activity_id) &&
    (filters.from === '' || c.visit_date >= filters.from) &&
    (filters.to === '' || c.visit_date <= filters.to) &&
    `${c.species_name} ${c.site_name} ${c.notes || ''}`.toLowerCase().includes(filters.search.toLowerCase()));

  const picked = activities.find((a) => String(a.id) === filters.activity_id);
  const chartVisits = picked ? [...shown].sort((a, b) => a.visit_date.localeCompare(b.visit_date)) : [];

  return (
    <>
      <Notification note={note} onDismiss={() => setNote(null)} />
      <PageHeader icon={CalendarCheck} tone="amber" title="Visits" subtitle="Follow-up visits: how many seedlings are still alive." />
      <View style={s.card}>
        <Fields values={form} set={setForm} plantings={plantings} onBusy={setUploading} />
        <Btn icon={Plus} title="Add visit" onPress={add} disabled={uploading} />
      </View>

      <Input value={filters.search} onChangeText={(search) => setFilters({ ...filters, search })} placeholder="Search visits…" />
      <Select options={plantings} value={filters.activity_id} onChange={(activity_id) => setFilters({ ...filters, activity_id })} placeholder="All plantings" />
      <DateInput value={filters.from} onChange={(from) => setFilters({ ...filters, from })} placeholder="From" />
      <DateInput value={filters.to} onChange={(to) => setFilters({ ...filters, to })} placeholder="To" />
      <Btn ghost title="Clear" onPress={() => setFilters(noFilters)} />
      <Text style={s.muted}>Showing {shown.length} of {visits.length}</Text>

      {picked && chartVisits.length > 0 && (
        <View style={s.card}>
          <Text style={s.h3}>{picked.species_name} at {picked.site_name}</Text>
          <Text style={s.muted}>Seedlings still alive at each visit, against the {picked.quantity_planted} planted.</Text>
          <LineChart
            data={chartVisits.map((v) => ({ label: v.visit_date.slice(5), value: Number(v.alive_count) }))}
            yMax={Number(picked.quantity_planted)}
            reference={{ value: Number(picked.quantity_planted), label: `Planted: ${picked.quantity_planted}` }}
          />
        </View>
      )}
      {filters.activity_id === '' && visits.length > 0 && <Text style={s.muted}>Tip: choose a planting in the filter above to see its survival over time.</Text>}

      <ErrorText message={error} />
      {loading && <Text style={s.muted}>Loading…</Text>}
      {shown.map((c) => {
        const rate = (c.alive_count / c.quantity_planted) * 100;
        return (
          <View key={c.id} style={s.item}>
            <View style={s.row}>
              <IconBox icon={CalendarCheck} tone="amber" />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={s.strong}>{c.species_name} at {c.site_name}</Text>
                <Text style={s.text}>{c.alive_count}/{c.quantity_planted} alive ({Math.round(rate)}%)</Text>
                <StatusBadge rate={rate} />
                <Text style={s.muted}>Visited {c.visit_date}</Text>
                {!!c.notes && <Text style={s.muted}>{c.notes}</Text>}
                {!!c.photo_path && <PhotoThumb name={c.photo_path} />}
              </View>
            </View>
            {isOfficer && (
              <View style={s.wrapRow}>
                <Btn ghost icon={Pencil} title="Edit" onPress={() => startEdit(c)} />
                <Btn ghost danger icon={Trash2} title="Delete" onPress={() => remove(c)} />
              </View>
            )}
            {isOfficer && editingId === c.id && (
              <View style={s.editBox}>
                <Text style={s.strong}>Editing visit for {c.species_name} at {c.site_name}</Text>
                <Fields values={editForm} set={setEditForm} plantings={plantings} onBusy={setUploading} />
                <ErrorText message={editError} />
                <View style={s.wrapRow}>
                  <Btn icon={Save} title="Save changes" onPress={saveEdit} disabled={uploading} />
                  <Btn ghost icon={X} title="Cancel" onPress={() => setEditingId(null)} />
                </View>
              </View>
            )}
          </View>
        );
      })}
      {!loading && shown.length === 0 && <Text style={s.empty}>{visits.length === 0 ? 'No visits yet.' : 'No visits match your filters.'}</Text>}
    </>
  );
}

export default function MonitoringVisits() {
  return <Screen><Content /></Screen>;
}

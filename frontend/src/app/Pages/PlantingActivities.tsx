import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Pencil, Plus, Save, Sprout, Trash2, X } from 'lucide-react-native';
import { api } from '../../api';
import { useAuth } from '../../auth';
import {
  Btn, confirmDelete, DateInput, ErrorText, IconBox, Input, Note, Notification, PageHeader,
  PhotoField, PhotoThumb, s, Screen, Select, StatusBadge,
} from '../../ui';

const empty = { site_id: '', species_id: '', group_name: '', quantity_planted: '', date_planted: '', photo_path: '', notes: '' };
const noFilters = { search: '', site_id: '', species_id: '' };
type Form = typeof empty;
type SetForm = (update: (v: Form) => Form) => void;
type Options = { value: number; label: string }[];

function Fields({ values, set, sites, species, onBusy }: { values: Form; set: SetForm; sites: Options; species: Options; onBusy: (b: boolean) => void }) {
  const change = (key: keyof Form) => (value: string) => set((v) => ({ ...v, [key]: value }));
  return (
    <>
      <Select options={sites} value={values.site_id} onChange={change('site_id')} placeholder="Choose a site" />
      <Select options={species} value={values.species_id} onChange={change('species_id')} placeholder="Choose a species" />
      <Input value={values.group_name} onChangeText={change('group_name')} placeholder="Group or school" maxLength={100} />
      <Input value={values.quantity_planted} onChangeText={change('quantity_planted')} placeholder="Quantity planted" keyboardType="number-pad" />
      <DateInput value={values.date_planted} onChange={change('date_planted')} placeholder="Date planted" />
      <Input value={values.notes} onChangeText={change('notes')} placeholder="Notes (optional)" />
      <PhotoField value={values.photo_path} onChange={change('photo_path')} onBusy={onBusy} />
    </>
  );
}

function Content() {
  const isOfficer = useAuth().user?.role === 'officer';
  const [activities, setActivities] = useState<any[]>([]);
  const [sites, setSites] = useState<any[]>([]);
  const [species, setSpecies] = useState<any[]>([]);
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
      const [a, st, sp] = await Promise.all([api.get('planting_activities.php'), api.get('sites.php'), api.get('species.php')]);
      setActivities(a); setSites(st); setSpecies(sp);
    } catch (e: any) { setError(e.message); } finally { setLoading(false); }
  }
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [a, st, sp] = await Promise.all([api.get('planting_activities.php'), api.get('sites.php'), api.get('species.php')]);
        if (active) { setActivities(a); setSites(st); setSpecies(sp); }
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
      await api.post('planting_activities.php', form);
      setForm(empty);
      setNote({ type: 'success', message: 'Planting added successfully.' });
      load();
    } catch (e: any) { setError(e.message); }
  }

  async function saveEdit() {
    try {
      setEditError(''); setNote(null);
      await api.put(`planting_activities.php?id=${editingId}`, editForm);
      setEditingId(null);
      setNote({ type: 'success', message: 'Planting updated successfully.' });
      load();
    } catch (e: any) { setEditError(e.message); }
  }

  function startEdit(b: any) {
    setEditError('');
    setEditingId(b.id);
    setEditForm({
      site_id: String(b.site_id), species_id: String(b.species_id), group_name: b.group_name || '',
      quantity_planted: String(b.quantity_planted), date_planted: b.date_planted,
      photo_path: b.photo_path || '', notes: b.notes || '',
    });
  }

  function remove(b: any) {
    confirmDelete(`Archive this planting of ${b.species_name} at ${b.site_name}? You can restore it from History.`, async () => {
      try {
        setError(''); setNote(null);
        await api.del(`planting_activities.php?id=${b.id}`);
        setNote({ type: 'delete', message: `Planting at ${b.site_name} archived.` });
        load();
      } catch (e: any) { setError(e.message); }
    });
  }

  const siteOptions = sites.map((x) => ({ value: x.id, label: x.name }));
  const speciesOptions = species.map((x) => ({ value: x.id, label: x.common_name }));
  const shown = activities.filter((b) =>
    (filters.site_id === '' || String(b.site_id) === filters.site_id) &&
    (filters.species_id === '' || String(b.species_id) === filters.species_id) &&
    `${b.species_name} ${b.site_name} ${b.group_name || ''} ${b.notes || ''}`.toLowerCase().includes(filters.search.toLowerCase()));

  return (
    <>
      <Notification note={note} onDismiss={() => setNote(null)} />
      <PageHeader icon={Sprout} tone="green" title="Plantings" subtitle="Each planting event: what, where and when." />
      <View style={s.card}>
        <Fields values={form} set={setForm} sites={siteOptions} species={speciesOptions} onBusy={setUploading} />
        <Btn icon={Plus} title="Add planting" onPress={add} disabled={uploading} />
      </View>

      <Input value={filters.search} onChangeText={(search) => setFilters({ ...filters, search })} placeholder="Search plantings…" />
      <Select options={siteOptions} value={filters.site_id} onChange={(site_id) => setFilters({ ...filters, site_id })} placeholder="All sites" />
      <Select options={speciesOptions} value={filters.species_id} onChange={(species_id) => setFilters({ ...filters, species_id })} placeholder="All species" />
      <Btn ghost title="Clear" onPress={() => setFilters(noFilters)} />
      <Text style={s.muted}>Showing {shown.length} of {activities.length}</Text>

      <ErrorText message={error} />
      {loading && <Text style={s.muted}>Loading…</Text>}
      {shown.map((b) => {
        const rate = b.latest_alive === null ? null : (b.latest_alive / b.quantity_planted) * 100;
        return (
          <View key={b.id} style={s.item}>
            <View style={s.row}>
              <IconBox icon={Sprout} tone="green" />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={s.strong}>{b.quantity_planted} × {b.species_name}</Text>
                <Text style={s.muted}>{b.site_name} · planted {b.date_planted}</Text>
                {!!b.group_name && <Text style={s.muted}>Planted by {b.group_name}</Text>}
                {rate === null
                  ? <Text style={s.muted}>No visits yet</Text>
                  : <><Text style={s.text}>Survival: {b.latest_alive}/{b.quantity_planted} alive ({Math.round(rate)}%)</Text><StatusBadge rate={rate} /></>}
                {!!b.notes && <Text style={s.muted}>{b.notes}</Text>}
                {!!b.photo_path && <PhotoThumb name={b.photo_path} />}
              </View>
            </View>
            {isOfficer && (
              <View style={s.wrapRow}>
                <Btn ghost icon={Pencil} title="Edit" onPress={() => startEdit(b)} />
                <Btn ghost danger icon={Trash2} title="Delete" onPress={() => remove(b)} />
              </View>
            )}
            {isOfficer && editingId === b.id && (
              <View style={s.editBox}>
                <Text style={s.strong}>Editing {b.species_name} at {b.site_name}</Text>
                <Fields values={editForm} set={setEditForm} sites={siteOptions} species={speciesOptions} onBusy={setUploading} />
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
      {!loading && shown.length === 0 && <Text style={s.empty}>{activities.length === 0 ? 'No plantings yet.' : 'No plantings match your filters.'}</Text>}
    </>
  );
}

export default function PlantingActivities() {
  return <Screen><Content /></Screen>;
}

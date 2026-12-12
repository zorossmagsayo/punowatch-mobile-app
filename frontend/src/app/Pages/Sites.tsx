import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { MapPin, Pencil, Plus, Save, Trash2, X } from 'lucide-react-native';
import { api } from '../../api';
import { Btn, confirmDelete, ErrorText, IconBox, Input, Note, Notification, PageHeader, s, Screen } from '../../ui';

const empty = { name: '', location: '', description: '' };
type Form = typeof empty;

function Fields({ values, set }: { values: Form; set: (v: Form) => void }) {
  return (
    <>
      <Input value={values.name} onChangeText={(name) => set({ ...values, name })} placeholder="Site name" maxLength={100} />
      <Input value={values.location} onChangeText={(location) => set({ ...values, location })} placeholder="Location" maxLength={255} />
      <Input value={values.description} onChangeText={(description) => set({ ...values, description })} placeholder="Description (optional)" />
    </>
  );
}

function Content() {
  const [sites, setSites] = useState<any[]>([]);
  const [form, setForm] = useState(empty);
  const [editForm, setEditForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [editError, setEditError] = useState('');
  const [note, setNote] = useState<Note>(null);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('sites.php').then(setSites).catch((e) => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function add() {
    try {
      setError(''); setNote(null);
      await api.post('sites.php', form);
      setForm(empty);
      setNote({ type: 'success', message: 'Site added successfully.' });
      load();
    } catch (e: any) { setError(e.message); }
  }

  async function saveEdit() {
    try {
      setEditError(''); setNote(null);
      await api.put(`sites.php?id=${editingId}`, editForm);
      setEditingId(null);
      setNote({ type: 'success', message: 'Site updated successfully.' });
      load();
    } catch (e: any) { setEditError(e.message); }
  }

  function startEdit(x: any) {
    setEditError('');
    setEditingId(x.id);
    setEditForm({ name: x.name, location: x.location, description: x.description || '' });
  }

  function remove(x: any) {
    confirmDelete(`Delete "${x.name}"? Its plantings and visits will be deleted too.`, async () => {
      try {
        setError(''); setNote(null);
        await api.del(`sites.php?id=${x.id}`);
        setNote({ type: 'delete', message: `Site "${x.name}" deleted.` });
        load();
      } catch (e: any) { setError(e.message); }
    });
  }

  const shown = sites.filter((x) => `${x.name} ${x.location} ${x.description || ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <Notification note={note} onDismiss={() => setNote(null)} />
      <PageHeader icon={MapPin} tone="blue" title="Planting Sites" subtitle="Where your seedlings are planted." />
      <View style={s.card}>
        <Fields values={form} set={setForm} />
        <Btn icon={Plus} title="Add site" onPress={add} />
      </View>
      <Input value={search} onChangeText={setSearch} placeholder="Search sites…" />
      <ErrorText message={error} />
      {loading && <Text style={s.muted}>Loading…</Text>}
      {shown.map((x) => (
        <View key={x.id} style={s.item}>
          <View style={s.row}>
            <IconBox icon={MapPin} tone="blue" />
            <View style={{ flex: 1 }}>
              <Text style={s.strong}>{x.name}</Text>
              <Text style={s.muted}>{x.location}</Text>
              {!!x.description && <Text style={s.muted}>{x.description}</Text>}
            </View>
          </View>
          <View style={s.wrapRow}>
            <Btn ghost icon={Pencil} title="Edit" onPress={() => startEdit(x)} />
            <Btn ghost danger icon={Trash2} title="Delete" onPress={() => remove(x)} />
          </View>
          {editingId === x.id && (
            <View style={s.editBox}>
              <Text style={s.strong}>Editing {x.name}</Text>
              <Fields values={editForm} set={setEditForm} />
              <ErrorText message={editError} />
              <View style={s.wrapRow}>
                <Btn icon={Save} title="Save changes" onPress={saveEdit} />
                <Btn ghost icon={X} title="Cancel" onPress={() => setEditingId(null)} />
              </View>
            </View>
          )}
        </View>
      ))}
      {!loading && shown.length === 0 && <Text style={s.empty}>{sites.length === 0 ? 'No sites yet.' : 'No sites match your search.'}</Text>}
    </>
  );
}

export default function Sites() {
  return <Screen officerOnly><Content /></Screen>;
}

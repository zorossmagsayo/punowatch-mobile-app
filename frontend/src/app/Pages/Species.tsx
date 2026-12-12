import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Leaf, Pencil, Plus, Save, Trash2, X } from 'lucide-react-native';
import { api } from '../../api';
import { Btn, confirmDelete, ErrorText, IconBox, Input, Note, Notification, PageHeader, s, Screen } from '../../ui';

const empty = { common_name: '', scientific_name: '' };
type Form = typeof empty;

function Fields({ values, set }: { values: Form; set: (v: Form) => void }) {
  return (
    <>
      <Input value={values.common_name} onChangeText={(common_name) => set({ ...values, common_name })} placeholder="Common name (e.g. Narra)" maxLength={100} />
      <Input value={values.scientific_name} onChangeText={(scientific_name) => set({ ...values, scientific_name })} placeholder="Scientific name (optional)" maxLength={150} />
    </>
  );
}

function Content() {
  const [species, setSpecies] = useState<any[]>([]);
  const [form, setForm] = useState(empty);
  const [editForm, setEditForm] = useState(empty);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [editError, setEditError] = useState('');
  const [note, setNote] = useState<Note>(null);
  const [loading, setLoading] = useState(true);

  const load = () => api.get('species.php').then(setSpecies).catch((e) => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function add() {
    try {
      setError(''); setNote(null);
      await api.post('species.php', form);
      setForm(empty);
      setNote({ type: 'success', message: 'Species added successfully.' });
      load();
    } catch (e: any) { setError(e.message); }
  }

  async function saveEdit() {
    try {
      setEditError(''); setNote(null);
      await api.put(`species.php?id=${editingId}`, editForm);
      setEditingId(null);
      setNote({ type: 'success', message: 'Species updated successfully.' });
      load();
    } catch (e: any) { setEditError(e.message); }
  }

  function startEdit(x: any) {
    setEditError('');
    setEditingId(x.id);
    setEditForm({ common_name: x.common_name, scientific_name: x.scientific_name || '' });
  }

  function remove(x: any) {
    confirmDelete(`Archive "${x.common_name}"? You can restore it from History.`, async () => {
      try {
        setError(''); setNote(null);
        await api.del(`species.php?id=${x.id}`);
        setNote({ type: 'delete', message: `Species "${x.common_name}" archived.` });
        load();
      } catch (e: any) { setError(e.message); }
    });
  }

  const shown = species.filter((x) => `${x.common_name} ${x.scientific_name || ''}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <Notification note={note} onDismiss={() => setNote(null)} />
      <PageHeader icon={Leaf} tone="teal" title="Species" subtitle="The kinds of seedlings you plant." />
      <View style={s.card}>
        <Fields values={form} set={setForm} />
        <Btn icon={Plus} title="Add species" onPress={add} />
      </View>
      <Input value={search} onChangeText={setSearch} placeholder="Search species…" />
      <ErrorText message={error} />
      {loading && <Text style={s.muted}>Loading…</Text>}
      {shown.map((x) => (
        <View key={x.id} style={s.item}>
          <View style={s.row}>
            <IconBox icon={Leaf} tone="teal" />
            <View style={{ flex: 1 }}>
              <Text style={s.strong}>{x.common_name}</Text>
              {!!x.scientific_name && <Text style={[s.muted, { fontStyle: 'italic' }]}>{x.scientific_name}</Text>}
            </View>
          </View>
          <View style={s.wrapRow}>
            <Btn ghost icon={Pencil} title="Edit" onPress={() => startEdit(x)} />
            <Btn ghost danger icon={Trash2} title="Delete" onPress={() => remove(x)} />
          </View>
          {editingId === x.id && (
            <View style={s.editBox}>
              <Text style={s.strong}>Editing {x.common_name}</Text>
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
      {!loading && shown.length === 0 && <Text style={s.empty}>{species.length === 0 ? 'No species yet.' : 'No species match your search.'}</Text>}
    </>
  );
}

export default function Species() {
  return <Screen officerOnly><Content /></Screen>;
}

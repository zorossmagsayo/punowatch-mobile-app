import { ReactNode, useState } from 'react';
import {
  Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet,
  Text, TextInput, TextInputProps, useWindowDimensions, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Href, Redirect, router, usePathname } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import {
  ArrowLeft, CalendarCheck, Camera, ChevronRight, CircleCheck, History as HistoryIcon, LayoutDashboard, Leaf, LogOut, MapPin, Menu, Minus,
  OctagonAlert, Sprout, Trash2, TreeDeciduous, TriangleAlert, Trophy, X,
} from 'lucide-react-native';
import { photoUrl, uploadPhoto } from './api';
import { useAuth } from './auth';
import { C, getStatus, serif, Tone, TONES } from './theme';

const LINKS = [
  { to: '/Pages/Dashboard', label: 'Dashboard', icon: LayoutDashboard, officer: true },
  { to: '/Pages/Sites', label: 'Sites', icon: MapPin, officer: true },
  { to: '/Pages/Species', label: 'Species', icon: Leaf, officer: true },
  { to: '/Pages/PlantingActivities', label: 'Plantings', icon: Sprout, officer: false },
  { to: '/Pages/MonitoringVisits', label: 'Visits', icon: CalendarCheck, officer: false },
];

export const go = (to: string) => router.replace(to as Href);

export function Brand({ color = C.ink }: { color?: string }) {
  return (
    <View style={s.row}>
      <View style={s.logo}><TreeDeciduous size={18} color="#fff" /></View>
      <Text style={{ fontFamily: serif, fontWeight: '700', fontSize: 20, color }}>PunoWatch</Text>
    </View>
  );
}

function BottomNav({ menuOpen, setMenuOpen }: { menuOpen: boolean; setMenuOpen: (open: boolean) => void }) {
  const { user, logout } = useAuth();
  const path = usePathname();
  const { width: viewportWidth } = useWindowDimensions();
  const desktopWeb = Platform.OS === 'web' && viewportWidth >= 768;
  const links = LINKS.filter((l) => !l.officer || user?.role === 'officer');
  return (
    <>
      <View style={s.mobileNav}>
        {links.map(({ to, label, icon: Icon }) => {
          const active = path === to;
          return (
            <Pressable key={to} accessibilityRole="button" accessibilityState={{ selected: active }} style={s.mobileNavItem} onPress={() => go(to)}>
              <Icon size={20} color={active ? C.brand : C.muted} />
              <Text numberOfLines={1} style={[s.mobileNavText, active && { color: C.brand, fontWeight: '700' }]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={() => setMenuOpen(false)}>
        <View style={s.menuOverlay}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close menu" style={StyleSheet.absoluteFillObject} onPress={() => setMenuOpen(false)} />
          <View style={[s.menuDrawerRail, desktopWeb && s.menuDrawerRailWeb]}>
          <SafeAreaView style={s.menuDrawer} edges={['top', 'bottom']}>
            <View style={s.menuHeader}>
              <Pressable accessibilityRole="button" accessibilityLabel="Back" style={s.menuBack} onPress={() => setMenuOpen(false)}><ArrowLeft size={20} color={C.ink} /></Pressable>
              <Text style={s.menuTitle}>Menu</Text>
            </View>
            {user?.role === 'officer' && <Pressable style={s.menuOption} onPress={() => { setMenuOpen(false); go('/Pages/SurvivalRanking'); }}>
              <View style={s.menuIcon}><Trophy size={18} color={C.brand} /></View><Text style={s.menuText}>Survival Ranking</Text><ChevronRight size={18} color={C.muted} />
            </Pressable>}
            <Pressable style={s.menuOption} onPress={() => { setMenuOpen(false); go('/Pages/History'); }}>
              <View style={s.menuIcon}><HistoryIcon size={18} color={C.brand} /></View><Text style={s.menuText}>History</Text><ChevronRight size={18} color={C.muted} />
            </Pressable>
            <View style={s.drawerBottom}>
              <View style={s.menuDivider} />
              <Pressable style={s.menuOption} onPress={async () => { setMenuOpen(false); await logout(); go('/'); }}>
                <View style={s.menuLogoutIcon}><LogOut size={18} color={C.danger} /></View><Text style={s.menuLogout}>Log out</Text><ChevronRight size={18} color={C.muted} />
              </Pressable>
            </View>
          </SafeAreaView>
          </View>
        </View>
      </Modal>
    </>
  );
}

// Every logged-in page uses the shared top bar and bottom navigation.
export function Screen({ children, officerOnly }: { children: ReactNode; officerOnly?: boolean }) {
  const { user, checking } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  if (checking) return <View style={s.center}><Text style={s.muted}>Loading PunoWatch…</Text></View>;
  if (!user) return <Redirect href="/" />;
  if (officerOnly && user.role !== 'officer') return <Redirect href={'/Pages/PlantingActivities' as Href} />;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom', 'right']}>
        <View style={s.appbar}>
          <Brand />
          <View style={s.appbarActions}>
            <Text style={s.appbarHint}>{user?.role === 'officer' ? 'Environment Officer' : 'Volunteer'}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Open menu" style={s.topMenuButton} onPress={() => setMenuOpen(true)}>
              <Menu size={20} color={menuOpen ? C.brand : C.muted} />
            </Pressable>
          </View>
        </View>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">{children}</ScrollView>
        </KeyboardAvoidingView>
        <BottomNav menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      </SafeAreaView>
    </View>
  );
}

export function IconBox({ icon: Icon, tone, size = 42 }: { icon: any; tone: Tone; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: TONES[tone].bg }}>
      <Icon size={size * 0.48} color={TONES[tone].fg} />
    </View>
  );
}

export function PageHeader({ icon, tone, title, subtitle }: { icon: any; tone: Tone; title: string; subtitle: string }) {
  return (
    <View style={s.pageHeader}>
      <IconBox icon={icon} tone={tone} size={48} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={s.eyebrow}>PUNOWATCH</Text>
        <Text style={s.h2}>{title}</Text>
        <Text style={s.muted}>{subtitle}</Text>
      </View>
    </View>
  );
}

type BtnProps = { title: string; onPress: () => void; icon?: any; ghost?: boolean; danger?: boolean; disabled?: boolean };
export function Btn({ title, onPress, icon: Icon, ghost, danger, disabled }: BtnProps) {
  const color = ghost ? (danger ? C.danger : C.brand) : '#fff';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [s.btn, ghost && s.ghost, (pressed || disabled) && { opacity: 0.6 }]}>
      {Icon && <Icon size={15} color={color} />}
      <Text style={{ color, fontWeight: '600', fontSize: 14 }}>{title}</Text>
    </Pressable>
  );
}

export function Input(props: TextInputProps) {
  return <TextInput placeholderTextColor="#94a39b" {...props} style={[s.input, props.style]} />;
}

type Option = { value: string | number; label: string };
export function Select({ options, value, onChange, placeholder }: { options: Option[]; value: string; onChange: (v: string) => void; placeholder: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = options.find((o) => String(o.value) === value);
  const matches = options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));
  const choose = (v: string) => { onChange(v); setOpen(false); setQuery(''); };
  return (
    <>
      <Pressable style={s.input} onPress={() => setOpen(true)}>
        <Text style={{ color: selected ? C.ink : '#94a39b', fontSize: 15 }}>{selected?.label ?? placeholder}</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={s.overlay}>
          <View style={s.sheet}>
            <Input value={query} onChangeText={setQuery} placeholder="Search…" />
            <ScrollView style={{ maxHeight: 300 }} keyboardShouldPersistTaps="handled">
              <Pressable style={s.option} onPress={() => choose('')}><Text style={s.muted}>{placeholder}</Text></Pressable>
              {matches.map((o) => (
                <Pressable key={o.value} style={s.option} onPress={() => choose(String(o.value))}>
                  <Text style={{ color: C.ink }}>{o.label}</Text>
                </Pressable>
              ))}
              {matches.length === 0 && <Text style={[s.muted, { padding: 10 }]}>No matching options.</Text>}
            </ScrollView>
            <Btn ghost title="Close" onPress={() => setOpen(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}

export function DateInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  const today = () => {
    const d = new Date();
    const two = (n: number) => String(n).padStart(2, '0');
    onChange(`${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`);
  };
  return (
    <View style={s.row}>
      <Input style={{ flex: 1 }} value={value} onChangeText={onChange} placeholder={`${placeholder} (YYYY-MM-DD)`} maxLength={10} />
      <Btn ghost title="Today" onPress={today} />
    </View>
  );
}

export function StatusBadge({ rate }: { rate: number | null }) {
  const st = getStatus(rate);
  const icons: Record<string, any> = { healthy: CircleCheck, risk: TriangleAlert, critical: OctagonAlert, unknown: Minus };
  const Icon = icons[st.key];
  return (
    <View style={[s.badge, { backgroundColor: st.bg }]}>
      <Icon size={13} color={st.fg} />
      <Text style={{ color: st.fg, fontSize: 12, fontWeight: '600' }}>{st.label}</Text>
    </View>
  );
}

export function Bar({ rate }: { rate: number | null }) {
  return (
    <View style={s.bar}>
      <View style={{ height: 8, borderRadius: 99, width: `${Math.min(rate ?? 0, 100)}%`, backgroundColor: getStatus(rate).bar }} />
    </View>
  );
}

export function ErrorText({ message }: { message: string }) {
  if (!message) return null;
  return <View style={s.error}><TriangleAlert size={16} color={C.danger} /><Text style={{ color: C.danger, flex: 1 }}>{message}</Text></View>;
}

export type Note = { type: 'success' | 'delete'; message: string } | null;
export function Notification({ note, onDismiss }: { note: Note; onDismiss: () => void }) {
  if (!note) return null;
  const del = note.type === 'delete';
  const color = del ? C.danger : '#1b6b3a';
  const Icon = del ? Trash2 : CircleCheck;
  return (
    <View style={[s.error, { backgroundColor: del ? C.dangerBg : '#eaf6ee', borderColor: del ? C.dangerLine : '#b9dfc7' }]}>
      <Icon size={18} color={color} />
      <Text style={{ color, flex: 1 }}>{note.message}</Text>
      <Pressable onPress={onDismiss} accessibilityLabel="Dismiss"><X size={16} color={color} /></Pressable>
    </View>
  );
}

// Deleting only archives a record; the officer can restore it from History.
export function confirmAction(message: string, label: string, run: () => void, destructive = true) {
  if (Platform.OS === 'web') { if (window.confirm(message)) run(); return; }
  Alert.alert('Confirm', message, [{ text: 'Cancel', style: 'cancel' }, { text: label, style: destructive ? 'destructive' : 'default', onPress: run }]);
}
export const confirmDelete = (message: string, run: () => void) => confirmAction(message, 'Archive', run);

export function PhotoField({ value, onChange, onBusy }: { value: string; onChange: (v: string) => void; onBusy: (b: boolean) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function pick() {
    setError('');
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
      if (result.canceled) return;
      setBusy(true);
      onBusy(true);
      onChange(await uploadPhoto(result.assets[0].uri));
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
      onBusy(false);
    }
  }

  return (
    <View style={{ gap: 6 }}>
      {value ? (
        <View style={s.row}>
          <Image source={{ uri: photoUrl(value) }} style={s.thumb} />
          <Btn ghost icon={X} title="Remove photo" onPress={() => onChange('')} />
        </View>
      ) : (
        <Pressable style={s.photoPick} onPress={pick} disabled={busy}>
          <Camera size={16} color={C.muted} />
          <Text style={s.muted}>{busy ? 'Uploading…' : 'Add photo (optional)'}</Text>
        </Pressable>
      )}
      <ErrorText message={error} />
    </View>
  );
}

export function PhotoThumb({ name }: { name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable onPress={() => setOpen(true)} accessibilityLabel="View photo larger" style={{ alignSelf: 'flex-start' }}>
        <Image source={{ uri: photoUrl(name) }} style={s.thumb} />
      </Pressable>
      <Modal visible={open} transparent onRequestClose={() => setOpen(false)}>
        <Pressable style={[s.overlay, { backgroundColor: '#000000e0' }]} onPress={() => setOpen(false)}>
          <Image source={{ uri: photoUrl(name) }} style={{ width: '100%', height: '80%' }} resizeMode="contain" />
          <Text style={{ color: '#fff', textAlign: 'center', padding: 12 }}>Tap to close</Text>
        </Pressable>
      </Modal>
    </>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  wrap: { width: '100%', maxWidth: 1040, alignSelf: 'center', paddingHorizontal: 18, paddingTop: 18, paddingBottom: 30, gap: 14 },
  logo: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center' },
  appbar: { width: '100%', maxWidth: 1040, minHeight: 58, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 18, backgroundColor: C.surface, borderBottomWidth: 1, borderColor: C.line },
  appbarActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  appbarHint: { color: C.muted, fontSize: 12, fontWeight: '600' },
  topMenuButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  mobileNav: { width: '100%', maxWidth: 1040, minHeight: 66, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', backgroundColor: C.surface, borderTopWidth: 1, borderColor: C.line, paddingHorizontal: 2, paddingTop: 5 },
  mobileNavItem: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 52, paddingHorizontal: 1 },
  mobileNavText: { color: C.muted, fontSize: 9, fontWeight: '600' },
  pageHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 13, backgroundColor: '#eaf3e9', borderRadius: 20, padding: 16, marginBottom: 2 },
  eyebrow: { color: C.brand, fontSize: 10, fontWeight: '800', letterSpacing: 1.3 },
  h2: { fontFamily: serif, fontSize: 25, lineHeight: 30, fontWeight: '700', color: C.ink },
  h3: { fontFamily: serif, fontSize: 19, fontWeight: '700', color: C.ink },
  text: { color: C.ink, fontSize: 14 },
  strong: { color: C.ink, fontSize: 15, fontWeight: '700' },
  muted: { color: C.muted, fontSize: 14 },
  card: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 20, padding: 17, gap: 12, shadowColor: '#21372b', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.045, shadowRadius: 10, elevation: 2 },
  item: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.line, borderRadius: 17, padding: 15, gap: 12 },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderColor: C.line, borderRadius: 12, padding: 24, textAlign: 'center', color: C.muted },
  editBox: { backgroundColor: C.brand50, borderWidth: 1, borderStyle: 'dashed', borderColor: C.brand, borderRadius: 14, padding: 12, gap: 10 },
  input: { minHeight: 50, borderWidth: 1, borderColor: '#dce4dc', borderRadius: 13, paddingHorizontal: 15, paddingVertical: 12, fontSize: 16, color: C.ink, backgroundColor: C.surface },
  btn: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 11, paddingHorizontal: 17, borderRadius: 13, borderWidth: 1, borderColor: C.brand, backgroundColor: C.brand },
  ghost: { backgroundColor: 'transparent', borderColor: C.line },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 2, paddingHorizontal: 10, borderRadius: 99, alignSelf: 'flex-start' },
  bar: { height: 8, borderRadius: 99, backgroundColor: C.brand50, overflow: 'hidden' },
  error: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: C.dangerLine, backgroundColor: C.dangerBg },
  overlay: { flex: 1, backgroundColor: '#051a1480', justifyContent: 'center', alignItems: 'center', padding: 20 },
  sheet: { width: '100%', maxWidth: 440, alignSelf: 'center', backgroundColor: C.surface, borderRadius: 20, padding: 17, gap: 12 },
  menuOverlay: { flex: 1, backgroundColor: '#051a1480', alignItems: 'center' },
  menuDrawerRail: { width: '100%', height: '100%', flexDirection: 'row', justifyContent: 'flex-end' },
  menuDrawerRailWeb: { maxWidth: 1040, paddingRight: 18 },
  menuDrawer: { width: '78%', maxWidth: 320, height: '100%', backgroundColor: C.surface, paddingHorizontal: 16, paddingTop: 12, borderLeftWidth: 1, borderColor: C.line, shadowColor: '#10251a', shadowOffset: { width: -8, height: 0 }, shadowOpacity: 0.12, shadowRadius: 16, elevation: 8 },
  menuHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 14, paddingBottom: 14, borderBottomWidth: 1, borderColor: C.line },
  menuBack: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { color: C.ink, fontSize: 18, fontWeight: '700' },
  menuOption: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, borderRadius: 14 },
  menuIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.brand50, alignItems: 'center', justifyContent: 'center' },
  menuText: { flex: 1, color: C.ink, fontSize: 15, fontWeight: '600' },
  drawerBottom: { marginTop: 'auto' },
  menuDivider: { height: 1, backgroundColor: C.line, marginVertical: 8, marginHorizontal: 8 },
  menuLogoutIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.dangerBg, alignItems: 'center', justifyContent: 'center' },
  menuLogout: { flex: 1, color: C.danger, fontSize: 15, fontWeight: '600' },
  option: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 13, borderRadius: 10 },
  photoPick: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: C.line, backgroundColor: C.surface },
  thumb: { width: 64, height: 64, borderRadius: 12, borderWidth: 1, borderColor: C.line },
});

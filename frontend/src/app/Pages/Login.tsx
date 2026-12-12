import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { Href, Redirect } from 'expo-router';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { CalendarCheck, Eye, EyeOff, Lock, LogIn, MapPin, Sprout, TreeDeciduous, User } from 'lucide-react-native';
import { useAuth } from '../../auth';
import { C, serif } from '../../theme';
import { Brand, ErrorText, s } from '../../ui';

const FEATURES = [
  { icon: MapPin, text: 'Map every planting site in one place' },
  { icon: Sprout, text: 'Record each planting' },
  { icon: CalendarCheck, text: 'Log visits and see survival at a glance' },
];

function Backdrop() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#1d4f6b" />
          <Stop offset="1" stopColor="#f4c98a" />
        </LinearGradient>
      </Defs>
      <Rect width="1600" height="900" fill="url(#sky)" />
      <Circle cx="1000" cy="330" r="58" fill="#ffe2a8" />
      <Path d="M0 540 C300 440 600 620 900 520 S1400 460 1600 540 V900 H0Z" fill="#4f8f6b" />
      <Path d="M0 660 C260 580 560 720 880 640 S1350 600 1600 680 V900 H0Z" fill="#2f6f55" />
      <Path d="M0 770 C320 710 620 830 960 760 S1400 740 1600 790 V900 H0Z" fill="#0f3329" />
      <Rect width="1600" height="900" fill="#051a14" opacity="0.45" />
    </Svg>
  );
}

export default function Login() {
  const { user, checking, login } = useAuth();
  const wide = useWindowDimensions().width > 900;
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (checking) return <View style={s.center}><Text style={s.muted}>Loading PunoWatch…</Text></View>;
  if (user) return <Redirect href={(user.role === 'officer' ? '/Pages/Dashboard' : '/Pages/PlantingActivities') as Href} />;

  async function submit() {
    setError('');
    setBusy(true);
    try {
      await login(name.trim(), password);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0d2a21' }}>
      <Backdrop />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={st.grid} keyboardShouldPersistTaps="handled">
          {wide && (
            <View style={{ flex: 1, gap: 16 }}>
              <View style={s.row}><TreeDeciduous size={22} color="#fff" /><Text style={st.white}>PunoWatch</Text></View>
              <Text style={st.hero}>Every seedling{'\n'}counts.</Text>
              <Text style={[st.white, { maxWidth: 460, lineHeight: 24 }]}>The seedling survival monitor for reforestation teams. Know what you planted, what survived, and where to act next.</Text>
              {FEATURES.map(({ icon: Icon, text }) => (
                <View key={text} style={s.row}><Icon size={18} color="#fff" /><Text style={st.white}>{text}</Text></View>
              ))}
            </View>
          )}
          <View style={st.card}>
            <Brand color={C.brand} />
            <View>
              <Text style={s.h2}>Welcome back</Text>
              <Text style={s.muted}>Log in to continue monitoring your seedlings.</Text>
            </View>
            <Text style={s.strong}>Name</Text>
            <View style={st.inputWrap}>
              <User size={16} color="#7d8d85" />
              <TextInput style={st.input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor="#94a39b" autoCapitalize="none" />
            </View>
            <Text style={s.strong}>Password</Text>
            <View style={st.inputWrap}>
              <Lock size={16} color="#7d8d85" />
              <TextInput style={st.input} value={password} onChangeText={setPassword} placeholder="••••••••" placeholderTextColor="#94a39b" secureTextEntry={!show} autoCapitalize="none" onSubmitEditing={submit} />
              <Pressable onPress={() => setShow(!show)} accessibilityLabel={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={16} color="#7d8d85" /> : <Eye size={16} color="#7d8d85" />}
              </Pressable>
            </View>
            <ErrorText message={error} />
            <Pressable style={[s.btn, { paddingVertical: 13 }, busy && { opacity: 0.6 }]} onPress={submit} disabled={busy}>
              <LogIn size={16} color="#fff" />
              <Text style={{ color: '#fff', fontWeight: '600' }}>{busy ? 'Logging in…' : 'Log in'}</Text>
            </Pressable>
            <View style={st.demo}>
              <Text style={s.strong}>Demo accounts</Text>
              <Text style={s.muted}>Officer: officer1 / officer@123</Text>
              <Text style={s.muted}>Volunteer: volunteer1 / volunteer@123</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const st = StyleSheet.create({
  grid: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 48, padding: 20, width: '100%', maxWidth: 1200, alignSelf: 'center' },
  white: { color: '#fff', fontSize: 15 },
  hero: { color: '#fff', fontFamily: serif, fontSize: 60, fontWeight: '700' },
  card: { width: '100%', maxWidth: 400, gap: 14, padding: 26, borderRadius: 22, backgroundColor: '#ffffffee' },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#d3dcd6', borderRadius: 8, paddingHorizontal: 12, backgroundColor: '#fff' },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: C.ink },
  demo: { padding: 10, gap: 2, borderWidth: 1, borderColor: '#d3dcd6', borderRadius: 8 },
});

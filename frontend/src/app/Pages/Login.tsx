import { memo, ReactNode, useEffect, useMemo, useState } from 'react';
import {
  AccessibilityInfo, Animated, Easing, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text,
  TextInput, useWindowDimensions, View,
} from 'react-native';
import { Href, Redirect } from 'expo-router';
import Svg, { Circle, Defs, LinearGradient, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import {
  CalendarCheck, Eye, EyeOff, Leaf as LeafIcon, Lock, LogIn, MapPin, Sprout, TreeDeciduous, User,
} from 'lucide-react-native';
import { useAuth } from '../../auth';
import { C, serif } from '../../theme';
import { Brand, ErrorText, s } from '../../ui';

/* ------------------------------------------------------------------ */
/* Content                                                             */
/* ------------------------------------------------------------------ */

const FEATURES = [
  { icon: MapPin, text: 'Map every planting site in one place' },
  { icon: Sprout, text: 'Record each planting' },
  { icon: CalendarCheck, text: 'Log visits and see survival at a glance' },
];
const TREES = ['Narra', 'Mahogany', 'Molave', 'Bamboo', 'Acacia', 'Mangrove', 'Kamagong', 'Dao', 'Lauan', 'Banaba'];

/* ------------------------------------------------------------------ */
/* Generated landscape scenes (same as the web loginScenes.js)         */
/* ------------------------------------------------------------------ */

function rng(seed: number) {
  let v = seed;
  return () => (v = (v * 16807) % 2147483647) / 2147483647;
}
const hillY = (x: number, base: number, amp: number, phase: number) =>
  base + Math.sin(x / 210 + phase) * amp + Math.sin(x / 90 + phase * 2) * (amp / 3);

type SceneDef = { top: string; bottom: string; sun: string; sunX: number; sunY: number; hills: string[]; seed: number };

const SCENES: SceneDef[] = [
  { top: '#1d4f6b', bottom: '#f4c98a', sun: '#ffe2a8', sunX: 1150, sunY: 330, hills: ['#4f8f6b', '#2f6f55', '#1b4d3d', '#0f3329'], seed: 7 },  // sunrise
  { top: '#3c8fb5', bottom: '#cfeee0', sun: '#fffbe6', sunX: 420, sunY: 240, hills: ['#6fb487', '#3f9168', '#256b4e', '#134536'], seed: 19 },   // midday
  { top: '#3a2c5c', bottom: '#f08a5d', sun: '#ffd1a0', sunX: 1250, sunY: 420, hills: ['#6b7d5a', '#3f5f4a', '#25443a', '#10281f'], seed: 31 },  // dusk
];

function buildScene({ hills, seed }: SceneDef) {
  const r = rng(seed);
  const out: ReactNode[] = [];
  hills.forEach((color, i) => {
    const base = 520 + i * 120;
    const amp = 70 - i * 10;
    const phase = seed + i * 1.7;
    let d = `M0 900 L0 ${hillY(0, base, amp, phase).toFixed(1)}`;
    for (let x = 20; x <= 1620; x += 20) d += ` L${x} ${hillY(x, base, amp, phase).toFixed(1)}`;
    out.push(<Path key={`h${i}`} d={`${d} L1620 900 Z`} fill={color} />);
    const count = 26 + i * 8;
    for (let t = 0; t < count; t++) {
      const x = r() * 1600;
      const y = hillY(x, base, amp, phase) + 6;
      const h = 40 + r() * 60 + i * 14;
      const w = h * 0.34;
      if (r() > 0.45) {
        out.push(<Polygon key={`t${i}-${t}`} points={`${x},${y - h} ${x - w},${y} ${x + w},${y}`} fill={color} />);
      } else {
        out.push(<Rect key={`t${i}-${t}`} x={x - 2} y={y - h * 0.4} width={4} height={h * 0.4} fill={color} />);
        out.push(<Circle key={`c${i}-${t}`} cx={x} cy={y - h * 0.6} r={w * 1.2} fill={color} />);
      }
    }
  });
  return out;
}

const SceneSvg = memo(function SceneSvg({ scene, index }: { scene: SceneDef; index: number }) {
  const body = useMemo(() => buildScene(scene), [scene]);
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <LinearGradient id={`sky${index}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={scene.top} />
          <Stop offset="1" stopColor={scene.bottom} />
        </LinearGradient>
        <RadialGradient id={`glow${index}`} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={scene.sun} stopOpacity={0.85} />
          <Stop offset="1" stopColor={scene.sun} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="1600" height="900" fill={`url(#sky${index})`} />
      <Circle cx={scene.sunX} cy={scene.sunY} r={300} fill={`url(#glow${index})`} />
      <Circle cx={scene.sunX} cy={scene.sunY} r={58} fill={scene.sun} />
      {body}
    </Svg>
  );
});

/* ------------------------------------------------------------------ */
/* ------------------------------------------------------------------ */
/* Animation helpers (React Native's built-in Animated: works on web and Expo Go) */
/* ------------------------------------------------------------------ */

const NATIVE = Platform.OS !== 'web';
const ease = Easing.bezier(0.2, 0.7, 0.2, 1);

// A value that loops 0 -> 1 forever. `start` (0-1) lets it begin part-way through, so it is already "mid-air".
function useLoop(seconds: number, start = 0) {
  const v = useState(() => new Animated.Value(start))[0];
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    const first = Animated.timing(v, { toValue: 1, duration: Math.max(1, (1 - start) * seconds * 1000), easing: Easing.linear, useNativeDriver: NATIVE });
    first.start(({ finished }) => {
      if (!finished) return;
      v.setValue(0);
      loop = Animated.loop(Animated.timing(v, { toValue: 1, duration: seconds * 1000, easing: Easing.linear, useNativeDriver: NATIVE }));
      loop.start();
    });
    return () => { first.stop(); loop?.stop(); };
  }, [v, seconds, start]);
  return v;
}

// Fade + slide in once on mount (web: page-in / card-in).
function useEntrance(delay: number, duration: number, dy: number, scale0: number, reduced: boolean) {
  const p = useState(() => new Animated.Value(reduced ? 1 : 0))[0];
  useEffect(() => {
    if (reduced) { p.setValue(1); return; }
    const a = Animated.timing(p, { toValue: 1, duration, delay, easing: ease, useNativeDriver: NATIVE });
    a.start();
    return () => a.stop();
  }, [p, delay, duration, reduced]);
  return {
    opacity: p,
    transform: [
      { translateY: p.interpolate({ inputRange: [0, 1], outputRange: [dy, 0] }) },
      { scale: p.interpolate({ inputRange: [0, 1], outputRange: [scale0, 1] }) },
    ],
  };
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.().then(setReduced).catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', setReduced);
    return () => sub?.remove?.();
  }, []);
  return reduced;
}

function Spinner() {
  const v = useLoop(0.7);
  return <Animated.View style={[st.spinner, { transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }]} />;
}

/* ------------------------------------------------------------------ */
/* Background: crossfading slideshow + Ken Burns zoom                  */
/* ------------------------------------------------------------------ */

const INTERVAL_MS = 7000;

function Slide({ scene, index, active, kenburns, w, h, still }: {
  scene: SceneDef; index: number; active: boolean; kenburns: Animated.Value; w: number; h: number; still: boolean;
}) {
  const fade = useState(() => new Animated.Value(active ? 1 : 0))[0];
  useEffect(() => {
    Animated.timing(fade, { toValue: active ? 1 : 0, duration: 1800, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE }).start();
  }, [active, fade]);
  const zoom = still ? [] : [
    { translateX: kenburns.interpolate({ inputRange: [0, 1], outputRange: [0, -0.015 * w] }) },
    { translateY: kenburns.interpolate({ inputRange: [0, 1], outputRange: [0, -0.01 * h] }) },
    { scale: kenburns.interpolate({ inputRange: [0, 1], outputRange: [1, 1.14] }) },
  ];
  return <Animated.View style={[StyleSheet.absoluteFill, { opacity: fade, transform: zoom }]}><SceneSvg scene={scene} index={index} /></Animated.View>;
}

function Shade() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="shadeSide" x1="0" y1="0" x2="1" y2="0.18">
          <Stop offset="0" stopColor="#051a14" stopOpacity={0.82} />
          <Stop offset="0.55" stopColor="#051a14" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#051a14" stopOpacity={0.3} />
        </LinearGradient>
        <RadialGradient id="shadeBottom" cx="0.5" cy="1.2" rx="0.6" ry="0.9" fx="0.5" fy="1.2">
          <Stop offset="0" stopColor="#051a14" stopOpacity={0.7} />
          <Stop offset="1" stopColor="#051a14" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width="100" height="100" fill="url(#shadeSide)" />
      <Rect width="100" height="100" fill="url(#shadeBottom)" />
    </Svg>
  );
}

/* ------------------------------------------------------------------ */
/* Falling leaves: 32 leaves, all blown down + right, spinning clockwise */
/* ------------------------------------------------------------------ */

const LEAF_COLORS = ['#bfe8c9', '#8fd3b0', '#6fb487', '#4f9f78', '#a9d98f', '#ffe2a8'];
const LEAVES = Array.from({ length: 32 }, (_, i) => {
  const size = 14 + ((i * 9) % 28);
  const depth = size / 41;
  const far = size < 26;
  const fall = far ? 20 + ((i * 3) % 9) : 11 + ((i * 5) % 6);
  return {
    left: `${((i * 37) % 130) - 30}%` as `${number}%`,
    size,
    fall,
    phase: (i * 4.7) % fall,          // already mid-air when the page opens
    drift: 18 + depth * 22,           // vw
    spinDur: 6 + ((i * 7) % 9),
    spinPhase: (i * 1.3) % 6,
    color: LEAF_COLORS[i % LEAF_COLORS.length],
    opacity: far ? 0.6 : 0.92,        // far leaves are softer (RN has no blur)
  };
});

const Leaf = memo(function Leaf({ l, w, h, slow }: { l: (typeof LEAVES)[number]; w: number; h: number; slow: number }) {
  const fall = useLoop(l.fall * slow, l.phase / l.fall);       // already mid-air when the page opens
  const spin = useLoop(l.spinDur * slow, l.spinPhase / l.spinDur);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute', top: 0, left: l.left, width: l.size, height: l.size,
        opacity: fall.interpolate({ inputRange: [0, 0.08, 0.92, 1], outputRange: [0, l.opacity, l.opacity, 0] }),
        transform: [
          { translateX: fall.interpolate({ inputRange: [0, 1], outputRange: [0, (l.drift / 100) * w] }) },
          { translateY: fall.interpolate({ inputRange: [0, 1], outputRange: [-0.12 * h, 1.12 * h] }) },
        ],
      }}>
      <Animated.View style={{ width: '100%', height: '100%', transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] }}>
        <Svg viewBox="0 0 24 24" width="100%" height="100%">
          <Path d="M12 1C20 7 20 17 12 23 4 17 4 7 12 1Z" fill={l.color} />
          <Path d="M12 6V22" stroke="rgba(5,26,20,.2)" strokeWidth={1.2} strokeLinecap="round" fill="none" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
});

/* ------------------------------------------------------------------ */
/* Drifting hills (seamless tiles, far one left, near one right)       */
/* ------------------------------------------------------------------ */

const TILE = 1440;

function HillTile({ fill, opacity, wave, height }: { fill: string; opacity: number; wave: number[]; height: number }) {
  return (
    <Svg width={TILE} height={height} viewBox="0 0 1440 200" preserveAspectRatio="none">
      <Path d={`M0 ${wave[0]} C240 ${wave[1]} 480 ${wave[1]} 720 ${wave[0]} S1200 ${wave[2]} 1440 ${wave[0]} V200 H0Z`} fill={fill} fillOpacity={opacity} />
    </Svg>
  );
}

function Hills({ w, still, fill, opacity, wave, height, seconds, reverse }: {
  w: number; still: boolean; fill: string; opacity: number; wave: number[]; height: number; seconds: number; reverse?: boolean;
}) {
  const tiles = Math.ceil(w / TILE) + 1;
  const loop = useLoop(seconds);
  const x = still ? (reverse ? -TILE : 0) : loop.interpolate({ inputRange: [0, 1], outputRange: reverse ? [-TILE, 0] : [0, -TILE] });
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 44, height, overflow: 'hidden' }}>
      <Animated.View style={{ flexDirection: 'row', width: tiles * TILE, height, transform: [{ translateX: x }] }}>
        {Array.from({ length: tiles }, (_, i) => <HillTile key={i} fill={fill} opacity={opacity} wave={wave} height={height} />)}
      </Animated.View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Infinite ticker                                                     */
/* ------------------------------------------------------------------ */

function TreeRow({ onLayout }: { onLayout?: (w: number) => void }) {
  return (
    <View style={{ flexDirection: 'row' }} onLayout={onLayout ? (e) => onLayout(e.nativeEvent.layout.width) : undefined}>
      {TREES.map((t) => (
        <View key={t} style={st.marqueeItem}>
          <LeafIcon size={14} color="#7fd1a8" />
          <Text style={st.marqueeText}>{t.toUpperCase()}</Text>
        </View>
      ))}
    </View>
  );
}

function Marquee() {
  const [rowW, setRowW] = useState(0);
  const loop = useLoop(38);
  return (
    <View pointerEvents="none" style={st.marquee}>
      <Animated.View style={{ flexDirection: 'row', transform: [{ translateX: loop.interpolate({ inputRange: [0, 1], outputRange: [0, -Math.max(rowW, 1)] }) }] }}>
        <TreeRow onLayout={setRowW} />
        <TreeRow />
        <TreeRow />
      </Animated.View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Backdrop                                                            */
/* ------------------------------------------------------------------ */

function Backdrop({ reduced }: { reduced: boolean }) {
  const { width: w, height: h } = useWindowDimensions();
  const [active, setActive] = useState(0);
  const kenburns = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    const id = setInterval(() => setActive((i) => (i + 1) % SCENES.length), INTERVAL_MS);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (reduced) return;
    const a = Animated.loop(Animated.sequence([
      Animated.timing(kenburns, { toValue: 1, duration: 24000, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE }),
      Animated.timing(kenburns, { toValue: 0, duration: 24000, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE }),
    ]));
    a.start();
    return () => a.stop();
  }, [kenburns, reduced]);

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden', backgroundColor: '#0d2a21' }]}>
      {SCENES.map((scene, i) => (
        <Slide key={i} scene={scene} index={i} active={i === active} kenburns={kenburns} w={w} h={h} still={reduced} />
      ))}
      <Shade />
      <View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
        {LEAVES.map((l, i) => <Leaf key={i} l={l} w={w} h={h} slow={reduced ? 1.6 : 1} />)}
      </View>
      <Hills w={w} still={reduced} fill="#8fd3b0" opacity={0.35} wave={[110, 40, 190]} height={170} seconds={90} />
      <Hills w={w} still={reduced} fill="#0f3d31" opacity={0.85} wave={[140, 70, 200]} height={120} seconds={45} reverse />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function Login() {
  const { user, checking, login } = useAuth();
  const reduced = useReducedMotion();
  const wide = useWindowDimensions().width > 900;
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const hero = useEntrance(0, 800, 10, 1, reduced);
  const card = useEntrance(100, 700, 24, 0.98, reduced);
  const shake = useState(() => new Animated.Value(0))[0];

  if (checking) return <View style={s.center}><Text style={s.muted}>Loading PunoWatch…</Text></View>;
  if (user) return <Redirect href={(user.role === 'officer' ? '/Pages/Dashboard' : '/Pages/PlantingActivities') as Href} />;

  async function submit() {
    setError('');
    setBusy(true);
    try {
      await login(name.trim(), password);
    } catch (e: any) {
      setError(e.message);
      if (!reduced) {
        Animated.sequence([-4, 4, -4, 4, 0].map((toValue) => Animated.timing(shake, { toValue, duration: 70, useNativeDriver: NATIVE }))).start();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0d2a21' }}>
      <Backdrop reduced={reduced} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={st.grid} keyboardShouldPersistTaps="handled">
          {wide && (
            <Animated.View style={[{ flex: 1, gap: 16 }, hero]}>
              <View style={s.row}><TreeDeciduous size={22} color="#fff" /><Text style={st.white}>PunoWatch</Text></View>
              <Text style={st.hero}>Every seedling{'\n'}counts.</Text>
              <Text style={[st.white, { maxWidth: 460, lineHeight: 24, color: 'rgba(255,255,255,.85)' }]}>
                The seedling survival monitor for reforestation teams. Know what you planted, what survived, and where to act next.
              </Text>
              {FEATURES.map(({ icon: Icon, text }) => (
                <View key={text} style={s.row}>
                  <View style={st.featureIcon}><Icon size={16} color="#fff" /></View>
                  <Text style={st.white}>{text}</Text>
                </View>
              ))}
            </Animated.View>
          )}

          <Animated.View style={[st.card, card]}>
            <Brand color={C.brand} />
            <View>
              <Text style={s.h2}>Welcome back</Text>
              <Text style={s.muted}>Log in to continue monitoring your seedlings.</Text>
            </View>
            <Text style={s.strong}>Name</Text>
            <View style={st.inputWrap}>
              <User size={16} color="#7d8d85" />
              <TextInput style={st.input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor="#94a39b" autoCapitalize="none" autoComplete="username" />
            </View>
            <Text style={s.strong}>Password</Text>
            <View style={st.inputWrap}>
              <Lock size={16} color="#7d8d85" />
              <TextInput style={st.input} value={password} onChangeText={setPassword} placeholder="••••••••" placeholderTextColor="#94a39b" secureTextEntry={!show} autoCapitalize="none" autoComplete="current-password" onSubmitEditing={submit} />
              <Pressable onPress={() => setShow(!show)} accessibilityLabel={show ? 'Hide password' : 'Show password'} hitSlop={8}>
                {show ? <EyeOff size={16} color="#7d8d85" /> : <Eye size={16} color="#7d8d85" />}
              </Pressable>
            </View>
            <Animated.View style={{ transform: [{ translateX: shake }] }}><ErrorText message={error} /></Animated.View>
            <Pressable style={({ pressed }) => [s.btn, { paddingVertical: 13, borderRadius: 10 }, (busy || pressed) && { opacity: 0.7 }]} onPress={submit} disabled={busy}>
              {busy ? <Spinner /> : <LogIn size={16} color="#fff" />}
              <Text style={{ color: '#fff', fontWeight: '600', fontSize: 15 }}>{busy ? 'Logging in…' : 'Log in'}</Text>
            </Pressable>
            <View style={st.demo}>
              <Text style={s.strong}>Demo accounts</Text>
              <Text style={st.demoText}>Officer: officer1 / officer@123</Text>
              <Text style={st.demoText}>Volunteer: volunteer1 / volunteer@123</Text>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
      <Marquee />
    </View>
  );
}

const st = StyleSheet.create({
  grid: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 56, paddingHorizontal: 20, paddingTop: 32, paddingBottom: 140, width: '100%', maxWidth: 1200, alignSelf: 'center' },
  white: { color: '#fff', fontSize: 15 },
  hero: { color: '#fff', fontFamily: serif, fontSize: 60, lineHeight: 66, fontWeight: '700', marginTop: 6, textShadowColor: 'rgba(0,0,0,.3)', textShadowRadius: 20 },
  featureIcon: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,.14)' },
  card: { width: '100%', maxWidth: 400, gap: 14, padding: 28, borderRadius: 22, backgroundColor: 'rgba(255,255,255,.93)', borderWidth: 1, borderColor: 'rgba(255,255,255,.6)', shadowColor: '#000', shadowOffset: { width: 0, height: 24 }, shadowOpacity: 0.4, shadowRadius: 40, elevation: 12 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#d3dcd6', borderRadius: 10, paddingHorizontal: 13, backgroundColor: '#fff' },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: C.ink },
  demo: { padding: 10, gap: 2, borderWidth: 1, borderColor: '#d3dcd6', borderRadius: 10, backgroundColor: 'rgba(255,255,255,.65)' },
  demoText: { color: '#65756d', fontSize: 12 },
  spinner: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: 'rgba(255,255,255,.4)', borderTopColor: '#fff' },
  marquee: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 44, overflow: 'hidden', justifyContent: 'center', backgroundColor: 'rgba(5,26,20,.6)', borderTopWidth: 1, borderColor: 'rgba(255,255,255,.12)' },
  marqueeItem: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingRight: 44 },
  marqueeText: { fontSize: 13, fontWeight: '500', letterSpacing: 0.5, color: 'rgba(255,255,255,.78)' },
});

import { Platform } from 'react-native';

export const C = {
  bg: '#f5f7f2', surface: '#ffffff', ink: '#17231d', muted: '#68766e', line: '#e4e9e2',
  brand: '#176b52', brand600: '#125640', brand100: '#d9eee4', brand50: '#eef7f1',
  amber: '#d4a017', danger: '#b3261e', dangerBg: '#fdecea', dangerLine: '#f4c7c3',
};

export const serif = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

export const TONES = {
  green: { bg: '#e3f3ea', fg: '#1b6b3a' },
  teal: { bg: '#dcf1ee', fg: '#14766b' },
  amber: { bg: '#fff4d6', fg: '#9a6700' },
  blue: { bg: '#e4eefb', fg: '#2456a6' },
};
export type Tone = keyof typeof TONES;

export const HEALTHY_MIN = 80;
export const AT_RISK_MIN = 50;

export function getStatus(rate: number | null | undefined) {
  if (rate === null || rate === undefined) return { key: 'unknown', label: 'No data', bg: '#eceae4', fg: '#6b6a65', bar: C.brand };
  if (rate >= HEALTHY_MIN) return { key: 'healthy', label: 'Healthy', bg: '#e3f3ea', fg: '#1b6b3a', bar: C.brand };
  if (rate >= AT_RISK_MIN) return { key: 'risk', label: 'At risk', bg: '#fff4d6', fg: '#9a6700', bar: C.amber };
  return { key: 'critical', label: 'Critical', bg: '#fde7e5', fg: C.danger, bar: C.danger };
}

import { Platform } from 'react-native';
import { fetch as expoFetch } from 'expo/fetch';
import { File } from 'expo-file-system';

const BASE = Platform.OS === 'web'
  ? 'http://localhost/punowatch-mobile-app/api'
  : process.env.EXPO_PUBLIC_API_URL;

async function read(res: { ok: boolean; status: number; json: () => Promise<any> }) {
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

async function request(path: string, options: RequestInit = {}) {
  return read(await fetch(`${BASE}/${path}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    ...options,
  }));
}

export const api = {
  get: (p: string) => request(p),
  post: (p: string, body: object) => request(p, { method: 'POST', body: JSON.stringify(body) }),
  put: (p: string, body: object) => request(p, { method: 'PUT', body: JSON.stringify(body) }),
  del: (p: string) => request(p, { method: 'DELETE' }),
};

export async function uploadPhoto(uri: string): Promise<string> {
  const body = new FormData();
  if (Platform.OS === 'web') {
    body.append('photo', await (await fetch(uri)).blob(), 'photo.jpg');
    const res = await fetch(`${BASE}/upload.php`, { method: 'POST', body, credentials: 'include' });
    return (await read(res)).photo;
  }
  body.append('photo', new File(uri) as any);
  const res = await expoFetch(`${BASE}/upload.php`, { method: 'POST', body, credentials: 'include' });
  return (await read(res)).photo;
}

export const photoUrl = (name: string) => `${BASE}/uploads/${name}`;

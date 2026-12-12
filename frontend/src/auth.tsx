import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { api } from './api';

export type User = { id: number; name: string; role: 'officer' | 'volunteer' };
type Auth = {
  user: User | null;
  checking: boolean;
  login: (name: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<Auth>(null as any);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.get('auth.php?action=me')
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  async function login(name: string, password: string) {
    const d = await api.post('auth.php?action=login', { name, password });
    setUser(d.user);
  }
  async function logout() {
    await api.post('auth.php?action=logout', {}).catch(() => {});
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, checking, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api, tokenStore, type User } from "../services/api";

interface Ctx { user: User | null; loading: boolean; login: (e: string, p: string) => Promise<void>; signup: (n: string, e: string, p: string) => Promise<void>; logout: () => void }
const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!tokenStore.get());
  const qc = useQueryClient();
  useEffect(() => {
    if (tokenStore.get()) api.me().then(setUser).catch(() => tokenStore.clear()).finally(() => setLoading(false));
    const expired = () => { setUser(null); qc.clear(); };
    window.addEventListener("auth-expired", expired);
    return () => window.removeEventListener("auth-expired", expired);
  }, [qc]);
  const done = (r: { access_token: string; user: User }) => { qc.clear(); tokenStore.set(r.access_token); setUser(r.user); };
  return (
    <AuthCtx.Provider value={{ user, loading,
      login: async (e, p) => done(await api.login({ email: e, password: p })),
      signup: async (n, e, p) => done(await api.signup({ name: n, email: e, password: p })),
      logout: () => { tokenStore.clear(); qc.clear(); setUser(null); } }}>
      {children}
    </AuthCtx.Provider>
  );
}

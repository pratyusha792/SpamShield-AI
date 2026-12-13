import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Button, Card, ErrorBox } from "../components/ui";

function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const { user, login, signup } = useAuth();
  const nav = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/detector";
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  if (user) return <Navigate to={from} replace />;
  const isSignup = mode === "signup";
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr("");
    if (isSignup && f.password.length < 8) return setErr("Password must be at least 8 characters.");
    setBusy(true);
    try { isSignup ? await signup(f.name, f.email, f.password) : await login(f.email, f.password); nav(from, { replace: true }); }
    catch (x) { setErr((x as Error).message); } finally { setBusy(false); }
  };
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <Card className="p-8">
        <h1 className="text-2xl font-bold">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="text-sm text-slate-400 mt-1 mb-6">{isSignup ? "Your analysis history is private to your account." : "Log in to open your detector and history."}</p>
        <form onSubmit={submit} className="space-y-4">
          {err && <ErrorBox msg={err} />}
          {isSignup && <label className="block text-sm">Name<input className="field mt-1.5" required minLength={2} value={f.name} onChange={set("name")} autoComplete="name" /></label>}
          <label className="block text-sm">Email<input className="field mt-1.5" type="email" required value={f.email} onChange={set("email")} autoComplete="email" /></label>
          <label className="block text-sm">Password<input className="field mt-1.5" type="password" required value={f.password} onChange={set("password")} autoComplete={isSignup ? "new-password" : "current-password"} /></label>
          <Button type="submit" loading={busy} className="w-full">{isSignup ? "Sign up" : "Log in"}</Button>
        </form>
        <p className="text-sm text-slate-400 mt-6 text-center">{isSignup ? "Already have an account?" : "New here?"}{" "}
          <Link className="text-cyanx hover:underline" to={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p>
      </Card>
    </div>
  );
}
export const Login = () => <AuthForm mode="login" />;
export const Signup = () => <AuthForm mode="signup" />;

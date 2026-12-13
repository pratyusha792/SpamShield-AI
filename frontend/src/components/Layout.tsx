import { Link, NavLink, Outlet, Navigate, useLocation, useNavigate } from "react-router-dom";
import { BarChart3, History, Info, LogOut, Menu, ScanSearch, Home, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { Button, Logo, Spinner } from "./ui";
import { cn } from "../lib/utils";

const links = [
  { to: "/", label: "Home", icon: Home }, { to: "/detector", label: "Detector", icon: ScanSearch },
  { to: "/dashboard", label: "Dashboard", icon: BarChart3 }, { to: "/history", label: "History", icon: History }, { to: "/about", label: "About", icon: Info },
];
const linkCls = ({ isActive }: { isActive: boolean }) => cn("flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium transition", isActive ? "bg-cyanx/15 text-cyanx" : "text-slate-400 hover:text-white hover:bg-white/5");

export function PublicLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const nav = useNavigate();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-950/70 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-5 h-16">
          <Logo />
          <nav className="hidden md:flex gap-1">{links.map((l) => <NavLink key={l.to} to={l.to} end className={linkCls}>{l.label}</NavLink>)}</nav>
          <div className="hidden md:flex gap-2">
            {user ? <><span className="self-center text-sm text-slate-400 mr-1">{user.name}</span><Button variant="ghost" onClick={() => { logout(); nav("/"); }}>Log out</Button></>
              : <><Link to="/login"><Button variant="ghost">Log in</Button></Link><Link to="/signup"><Button>Sign up</Button></Link></>}
          </div>
          <button className="md:hidden text-white" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
        {open && <div className="md:hidden px-5 pb-4 space-y-1" onClick={() => setOpen(false)}>
          {links.map((l) => <NavLink key={l.to} to={l.to} end className={linkCls}>{l.label}</NavLink>)}
          {user ? <Button variant="ghost" className="w-full" onClick={() => { logout(); nav("/"); }}>Log out</Button>
            : <div className="flex gap-2 pt-2"><Link className="flex-1" to="/login"><Button variant="ghost" className="w-full">Log in</Button></Link><Link className="flex-1" to="/signup"><Button className="w-full">Sign up</Button></Link></div>}
        </div>}
      </header>
      <main className="flex-1 page"><Outlet /></main>
      <footer className="border-t border-white/10 py-8 mt-16">
        <div className="mx-auto max-w-6xl px-5 flex flex-col md:flex-row justify-between gap-3 text-sm text-slate-500">
          <Logo /><p>B.Tech Computer Science project. Rule-based explainable classifier, not a trained ML model.</p>
        </div>
      </footer>
    </div>
  );
}

export function AppLayout() {
  const { user, loading, logout } = useAuth();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  if (loading) return <Spinner />;
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />;
  const side = (
    <div className="flex h-full flex-col p-4">
      <div className="px-2 py-2 mb-6"><Logo /></div>
      <nav className="space-y-1 flex-1" onClick={() => setOpen(false)}>
        {links.map((l) => <NavLink key={l.to} to={l.to} end className={linkCls}><l.icon className="size-4" />{l.label}</NavLink>)}
      </nav>
      <div className="glass p-3 text-sm"><p className="font-semibold text-white truncate">{user.name}</p><p className="text-slate-400 truncate text-xs mb-3">{user.email}</p>
        <Button variant="ghost" className="w-full !py-2" onClick={logout}><LogOut className="size-4" />Log out</Button></div>
    </div>
  );
  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden md:block w-64 shrink-0 border-r border-white/10 bg-ink-900/60 sticky top-0 h-screen">{side}</aside>
      <div className="md:hidden flex items-center justify-between border-b border-white/10 px-4 h-14 sticky top-0 z-40 bg-ink-950/80 backdrop-blur-xl">
        <Logo /><button aria-label="Menu" onClick={() => setOpen(true)} className="text-white"><Menu /></button></div>
      {open && <div className="md:hidden fixed inset-0 z-50 bg-black/70" onClick={() => setOpen(false)}><aside className="w-64 h-full bg-ink-900" onClick={(e) => e.stopPropagation()}>{side}</aside></div>}
      <main key={loc.pathname} className="flex-1 min-w-0 p-5 md:p-8 page"><Outlet /></main>
    </div>
  );
}

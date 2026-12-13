import { Link } from "react-router-dom";
import { Loader2, ShieldCheck, X } from "lucide-react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn, riskColor } from "../lib/utils";

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 font-display font-semibold text-white">
      <span className="grid place-items-center size-9 rounded-xl bg-gradient-to-br from-cyanx to-violetx shadow-lg shadow-cyan-500/20"><ShieldCheck className="size-5 text-ink-950" /></span>
      SpamShield <span className="text-cyanx -ml-1.5">AI</span>
    </Link>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger"; loading?: boolean };
export function Button({ variant = "primary", loading, className, children, disabled, ...p }: BtnProps) {
  const v = { primary: "bg-gradient-to-r from-cyanx to-blue-500 text-ink-950 hover:brightness-110 shadow-lg shadow-cyan-500/20",
    ghost: "bg-white/5 border border-white/10 text-slate-100 hover:bg-white/10", danger: "bg-rose-500/90 text-white hover:bg-rose-500" }[variant];
  return (
    <button disabled={disabled || loading} className={cn("inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-cyanx", v, className)} {...p}>
      {loading && <Loader2 className="size-4 animate-spin" />}{children}
    </button>
  );
}

export const Card = ({ className, children }: { className?: string; children: ReactNode }) => <div className={cn("glass p-5", className)}>{children}</div>;

export const Badge = ({ spam }: { spam: boolean }) => (
  <span className={cn("inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold", spam ? "text-rose-300 bg-rose-500/15 border-rose-400/30" : "text-teal-300 bg-teal-500/15 border-teal-400/30")}>{spam ? "SPAM" : "NOT SPAM"}</span>
);
export const RiskBadge = ({ risk }: { risk: string }) => <span className={cn("inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold", riskColor(risk))}>{risk}</span>;

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4" onClick={onClose} role="dialog" aria-modal="true">
      <div className="glass bg-ink-800 w-full max-w-2xl max-h-[88vh] overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 mb-4"><h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-white"><X className="size-5" /></button></div>
        {children}
      </div>
    </div>
  );
}

export const ErrorBox = ({ msg }: { msg: string }) => <div role="alert" className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{msg}</div>;
export const Spinner = () => <div className="grid place-items-center py-20"><Loader2 className="size-8 animate-spin text-cyanx" /></div>;

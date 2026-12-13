import { AlertTriangle, CheckCircle2, Link2 } from "lucide-react";
import type { Analysis } from "../services/api";
import { cn } from "../lib/utils";
import { RiskBadge } from "./ui";

export function AnalysisResult({ a }: { a: Analysis }) {
  const spam = a.classification === "SPAM";
  const tone = spam ? { ring: "border-rose-400/40", text: "text-rose-300", bar: "from-rose-500 to-orange-400", bg: "bg-rose-500/10" }
    : { ring: "border-teal-400/40", text: "text-teal-300", bar: "from-teal-400 to-emerald-400", bg: "bg-teal-500/10" };
  const Icon = spam ? AlertTriangle : CheckCircle2;
  return (
    <div className="space-y-4">
      <div className={cn("rounded-2xl border p-5", tone.ring, tone.bg)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3"><Icon className={cn("size-9", tone.text)} />
            <div><p className="text-xs text-slate-400">Classification</p><p className={cn("font-display text-2xl font-bold", tone.text)}>{a.classification}</p></div></div>
          <div className="text-right"><p className="text-xs text-slate-400">Risk level</p><RiskBadge risk={a.risk_level} /></div>
        </div>
        <div className="mt-5">
          <div className="flex justify-between text-sm mb-1.5"><span className="text-slate-300">Spam probability</span><span className="font-semibold text-white">{a.spam_probability}%</span></div>
          <div className="h-2.5 rounded-full bg-white/10 overflow-hidden" role="progressbar" aria-valuenow={a.spam_probability} aria-valuemin={0} aria-valuemax={100}>
            <div className={cn("h-full rounded-full bg-gradient-to-r transition-all duration-700", tone.bar)} style={{ width: `${a.spam_probability}%` }} /></div>
        </div>
        <p className="mt-4 text-sm text-slate-200">{a.explanation}</p>
      </div>
      <Section title="Reasons for this result">
        <ul className="space-y-2 text-sm text-slate-300 list-disc pl-5">{a.reasons.map((r, i) => <li key={i}>{r}</li>)}</ul></Section>
      <Section title="Suspicious keywords and phrases">
        {a.suspicious_phrases.length ? <div className="flex flex-wrap gap-2">{a.suspicious_phrases.map((p) => <span key={p} className="rounded-lg bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 text-xs text-amber-200">{p}</span>)}</div>
          : <p className="text-sm text-slate-400">None found.</p>}</Section>
      <Section title="URLs found">
        {a.urls.length ? <ul className="space-y-1.5 text-sm">{a.urls.map((u) => { const bad = a.suspicious_urls.includes(u);
          return <li key={u} className="flex items-start gap-2 break-all"><Link2 className={cn("size-4 mt-0.5 shrink-0", bad ? "text-rose-300" : "text-slate-500")} />
            <span className={bad ? "text-rose-200" : "text-slate-300"}>{u}{bad && <em className="not-italic ml-2 text-xs text-rose-300">(suspicious)</em>}</span></li>; })}</ul>
          : <p className="text-sm text-slate-400">No URLs in this email.</p>}</Section>
      <p className="text-xs text-slate-500">Engine: {a.engine}</p>
    </div>
  );
}
const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="glass p-4"><h3 className="text-sm font-semibold mb-3">{title}</h3>{children}</div>
);

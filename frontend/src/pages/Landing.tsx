import { Link } from "react-router-dom";
import { Eye, FileSearch, FileText, Link2, ListChecks, Lock, ScanSearch, Gauge } from "lucide-react";
import { Button, Card } from "../components/ui";
import { useAuth } from "../hooks/useAuth";

const stats = [["Emails Analyzed", "12,480"], ["Spam Detected", "4,317"], ["Legitimate Emails", "8,163"], ["Detection Accuracy", "96.2%"]];
const steps = [
  { icon: FileText, t: "Submit an email", d: "Paste the subject and body of any message into the detector." },
  { icon: ScanSearch, t: "Analyze suspicious patterns", d: "The engine normalizes the text, extracts links and scores risky phrases and formatting." },
  { icon: ListChecks, t: "Receive an explainable classification", d: "Get a verdict, a probability and the exact reasons behind it." },
];
const features = [
  { icon: Eye, t: "Explainable results", d: "Every verdict lists the phrases, links and patterns that triggered it." },
  { icon: Link2, t: "URL inspection", d: "Flags shortened links, raw IP addresses, look-alike domains and risky endings." },
  { icon: Gauge, t: "Weighted scoring", d: "Phrase categories carry different weights, from promo pressure to credential theft." },
  { icon: FileSearch, t: "Searchable history", d: "Revisit, filter and export every analysis as CSV." },
  { icon: Lock, t: "Private by account", d: "Passwords are hashed and each user only sees their own records." },
  { icon: Gauge, t: "Live analytics", d: "Dashboard charts are computed from your stored analyses." },
];

export default function Landing() {
  const { user } = useAuth();
  return (
    <div>
      <section className="mx-auto max-w-6xl px-5 pt-16 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold leading-[1.1]">Secure Your Inbox with Intelligent Spam Detection</h1>
          <p className="mt-5 text-lg text-slate-400 max-w-xl">SpamShield AI classifies emails as spam or legitimate using an explainable engine, then shows you exactly which phrases, links and patterns drove the decision.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/detector"><Button className="!px-6 !py-3">Analyze an Email</Button></Link>
            <Link to="/dashboard"><Button variant="ghost" className="!px-6 !py-3">Explore Dashboard</Button></Link>
          </div>
          {!user && <p className="mt-4 text-sm text-slate-500">A free account is needed to save your analysis history.</p>}
        </div>
        <Card className="!p-0 overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-white/10 text-xs text-slate-400"><span>Example analysis (illustration)</span><span className="rounded-full bg-rose-500/15 text-rose-300 border border-rose-400/30 px-2.5 py-0.5 font-semibold">SPAM · 94%</span></div>
          <div className="p-5 text-sm leading-relaxed text-slate-300">
            <p className="text-white font-semibold mb-2"><mark className="bg-amber-400/20 text-amber-200 rounded px-1">URGENT</mark>: Account suspended</p>
            <p>Dear user, we noticed <mark className="bg-amber-400/20 text-amber-200 rounded px-1">unusual activity</mark>. <mark className="bg-amber-400/20 text-amber-200 rounded px-1">Verify your account immediately</mark> at <mark className="bg-rose-400/20 text-rose-200 rounded px-1">http://bit.ly/x9Ka2</mark> and <mark className="bg-amber-400/20 text-amber-200 rounded px-1">confirm your password</mark> to avoid closure.</p>
            <ul className="mt-4 space-y-1 text-xs text-slate-400 list-disc pl-4"><li>Urgency language pressures the reader</li><li>Shortened link hides the real destination</li><li>Requests account credentials</li></ul>
          </div>
        </Card>
      </section>

      <section className="mx-auto max-w-6xl px-5">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{stats.map(([l, v]) => <Card key={l}><p className="font-display text-3xl font-bold text-white">{v}</p><p className="text-sm text-slate-400 mt-1">{l}</p></Card>)}</div>
        <p className="text-xs text-slate-500 mt-3">These figures are sample benchmarks for demonstration, not live data. Your own numbers appear on your dashboard.</p>
      </section>

      <section className="mx-auto max-w-6xl px-5 mt-24">
        <h2 className="text-3xl font-bold mb-8">How SpamShield AI works</h2>
        <div className="grid md:grid-cols-3 gap-4">{steps.map((s, i) => <Card key={s.t}><div className="flex items-center gap-3 mb-3"><span className="grid place-items-center size-9 rounded-full bg-cyanx/15 text-cyanx font-display font-bold">{i + 1}</span><s.icon className="size-5 text-violetx" /></div>
          <h3 className="font-semibold">{s.t}</h3><p className="text-sm text-slate-400 mt-1.5">{s.d}</p></Card>)}</div>
      </section>

      <section className="mx-auto max-w-6xl px-5 mt-24">
        <h2 className="text-3xl font-bold mb-8">Built for clarity</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{features.map((f) => <Card key={f.t}><f.icon className="size-5 text-cyanx" /><h3 className="font-semibold mt-3">{f.t}</h3><p className="text-sm text-slate-400 mt-1.5">{f.d}</p></Card>)}</div>
      </section>
    </div>
  );
}

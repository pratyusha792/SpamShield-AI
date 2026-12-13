import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, Inbox, MailCheck, ShieldAlert } from "lucide-react";
import { api } from "../services/api";
import { Badge, Button, Card, ErrorBox, RiskBadge, Spinner } from "../components/ui";
import { fmtDate } from "../lib/utils";

const tip = { contentStyle: { background: "#111a2e", border: "1px solid rgba(255,255,255,.1)", borderRadius: 12, color: "#fff" } };

export default function Dashboard() {
  const { data: s, isLoading, error } = useQuery({ queryKey: ["stats"], queryFn: api.stats });
  if (isLoading) return <Spinner />;
  if (error || !s) return <ErrorBox msg={(error as Error)?.message ?? "Could not load stats"} />;
  const cards = [
    { label: "Emails analyzed", v: s.total, icon: Inbox, c: "text-cyanx" }, { label: "Spam detected", v: s.spam, icon: ShieldAlert, c: "text-rose-300" },
    { label: "Legitimate emails", v: s.not_spam, icon: MailCheck, c: "text-teal-300" }, { label: "Spam percentage", v: `${s.spam_rate}%`, icon: Activity, c: "text-violetx" },
  ];
  const daily = s.daily.map((d) => ({ ...d, label: d.date.slice(5) }));
  return (
    <div className="space-y-6 max-w-6xl">
      <div><h1 className="text-3xl font-bold">Dashboard</h1><p className="text-slate-400 mt-1">Calculated from your stored analyses (daily buckets use UTC dates).</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => <Card key={c.label}><c.icon className={`size-5 ${c.c}`} /><p className="font-display text-3xl font-bold text-white mt-3">{c.v}</p><p className="text-sm text-slate-400">{c.label}</p></Card>)}
      </div>
      {s.total === 0 ? (
        <Card className="text-center py-14"><p className="text-white font-semibold">No analyses yet</p><p className="text-sm text-slate-400 mt-1 mb-5">Analyze your first email to populate the charts.</p>
          <Link to="/detector"><Button>Analyze an email</Button></Link></Card>
      ) : (
        <>
          <div className="grid lg:grid-cols-5 gap-4">
            <Card className="lg:col-span-2"><h2 className="font-semibold mb-2">Spam vs not spam</h2>
              <ResponsiveContainer width="100%" height={260}><PieChart>
                <Pie data={[{ name: "Spam", value: s.spam }, { name: "Not spam", value: s.not_spam }]} dataKey="value" innerRadius={60} outerRadius={95} paddingAngle={3} stroke="none">
                  <Cell fill="#fb7185" /><Cell fill="#2dd4bf" /></Pie><Tooltip {...tip} /><Legend /></PieChart></ResponsiveContainer></Card>
            <Card className="lg:col-span-3"><h2 className="font-semibold mb-2">Analyses per day (last 14 days)</h2>
              <ResponsiveContainer width="100%" height={260}><BarChart data={daily}>
                <CartesianGrid stroke="rgba(255,255,255,.07)" vertical={false} /><XAxis dataKey="label" stroke="#64748b" fontSize={12} /><YAxis allowDecimals={false} stroke="#64748b" fontSize={12} />
                <Tooltip {...tip} cursor={{ fill: "rgba(255,255,255,.05)" }} /><Legend />
                <Bar dataKey="spam" name="Spam" stackId="a" fill="#fb7185" /><Bar dataKey="not_spam" name="Not spam" stackId="a" fill="#2dd4bf" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></Card>
          </div>
          <Card><h2 className="font-semibold mb-3">Recent activity</h2>
            <div className="overflow-x-auto"><table className="w-full text-sm min-w-[560px]"><thead><tr className="text-left text-slate-400 border-b border-white/10">
              <th className="py-2 pr-3 font-medium">Subject</th><th className="font-medium">Result</th><th className="font-medium">Probability</th><th className="font-medium">Risk</th><th className="font-medium">Date</th></tr></thead>
              <tbody>{s.recent.map((a) => <tr key={a.id} className="border-b border-white/5"><td className="py-2.5 pr-3 max-w-[260px] truncate text-white">{a.subject}</td>
                <td><Badge spam={a.classification === "SPAM"} /></td><td>{a.spam_probability}%</td><td><RiskBadge risk={a.risk_level} /></td><td className="text-slate-400">{fmtDate(a.created_at)}</td></tr>)}</tbody></table></div>
          </Card>
        </>
      )}
    </div>
  );
}

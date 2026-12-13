import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Search, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { api, type Analysis } from "../services/api";
import { AnalysisResult } from "../components/AnalysisResult";
import { Badge, Button, Card, ErrorBox, Modal, RiskBadge, Spinner } from "../components/ui";
import { fmtDate, toCSV } from "../lib/utils";

export default function HistoryPage() {
  const qc = useQueryClient();
  const { data = [], isLoading, error } = useQuery({ queryKey: ["history"], queryFn: api.history });
  const [q, setQ] = useState(""); const [filter, setFilter] = useState<"all" | "SPAM" | "NOT SPAM">("all"); const [sort, setSort] = useState<"new" | "old">("new");
  const [sel, setSel] = useState<Analysis | null>(null); const [confirm, setConfirm] = useState(false);
  const clear = useMutation({ mutationFn: api.clearHistory, onSuccess: () => { setConfirm(false); qc.invalidateQueries({ queryKey: ["history"] }); qc.invalidateQueries({ queryKey: ["stats"] }); } });
  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return data.filter((a) => (filter === "all" || a.classification === filter) && (!t || a.subject.toLowerCase().includes(t) || a.content.toLowerCase().includes(t)))
      .sort((a, b) => (sort === "new" ? 1 : -1) * (new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
  }, [data, q, filter, sort]);
  const exportCsv = () => {
    const csv = toCSV(rows.map((a) => ({ subject: a.subject, date: a.created_at, classification: a.classification, spam_probability: a.spam_probability, risk_level: a.risk_level, suspicious_phrases: a.suspicious_phrases.join("; "), urls: a.urls.join("; ") })));
    const el = document.createElement("a"); el.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); el.download = "spamshield-history.csv"; el.click(); URL.revokeObjectURL(el.href);
  };
  if (isLoading) return <Spinner />;
  return (
    <div className="max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-3xl font-bold">History</h1><p className="text-slate-400 mt-1">{data.length} saved {data.length === 1 ? "analysis" : "analyses"}</p></div>
        <div className="flex gap-2"><Button variant="ghost" onClick={exportCsv} disabled={!rows.length}><Download className="size-4" />Export CSV</Button>
          <Button variant="danger" onClick={() => setConfirm(true)} disabled={!data.length}><Trash2 className="size-4" />Clear history</Button></div>
      </div>
      {error && <ErrorBox msg={(error as Error).message} />}
      <Card className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1"><Search className="absolute left-3.5 top-3 size-4 text-slate-500" /><input className="field pl-10" placeholder="Search subject or content" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" /></div>
        <select className="field md:w-44" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} aria-label="Filter"><option value="all">All results</option><option value="SPAM">Spam</option><option value="NOT SPAM">Not spam</option></select>
        <select className="field md:w-44" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Sort"><option value="new">Newest first</option><option value="old">Oldest first</option></select>
      </Card>
      {!data.length ? (
        <Card className="text-center py-14"><p className="text-white font-semibold">Nothing here yet</p><p className="text-sm text-slate-400 mt-1 mb-5">Your analyzed emails will be saved here.</p><Link to="/detector"><Button>Analyze an email</Button></Link></Card>
      ) : !rows.length ? <Card className="text-center py-10 text-slate-400">No analyses match your search or filter.</Card> : (
        <Card className="!p-0 overflow-x-auto"><table className="w-full text-sm min-w-[680px]"><thead><tr className="text-left text-slate-400 border-b border-white/10">
          <th className="p-4 font-medium">Subject</th><th className="font-medium">Date</th><th className="font-medium">Result</th><th className="font-medium">Probability</th><th className="font-medium">Risk</th><th /></tr></thead>
          <tbody>{rows.map((a) => <tr key={a.id} className="border-b border-white/5 hover:bg-white/[0.03]"><td className="p-4 max-w-[280px] truncate text-white">{a.subject}</td>
            <td className="text-slate-400">{fmtDate(a.created_at)}</td><td><Badge spam={a.classification === "SPAM"} /></td><td>{a.spam_probability}%</td><td><RiskBadge risk={a.risk_level} /></td>
            <td className="pr-4 text-right"><Button variant="ghost" className="!py-1.5 !px-3" onClick={() => setSel(a)}>Details</Button></td></tr>)}</tbody></table></Card>
      )}
      {sel && <Modal title={sel.subject} onClose={() => setSel(null)}><p className="text-xs text-slate-400 mb-4">{fmtDate(sel.created_at)}</p><AnalysisResult a={sel} />
        <details className="glass p-4 mt-4"><summary className="cursor-pointer text-sm font-semibold">Original email content</summary><pre className="mt-3 whitespace-pre-wrap break-words text-xs text-slate-300 font-sans">{sel.content}</pre></details></Modal>}
      {confirm && <Modal title="Clear all history?" onClose={() => setConfirm(false)}>
        <p className="text-sm text-slate-300 mb-5">This permanently deletes all {data.length} saved analyses and resets your dashboard. This cannot be undone.</p>
        {clear.error && <ErrorBox msg={(clear.error as Error).message} />}
        <div className="flex justify-end gap-2 mt-3"><Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" loading={clear.isPending} onClick={() => clear.mutate()}>Delete everything</Button></div></Modal>}
    </div>
  );
}

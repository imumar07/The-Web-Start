"use client";
import { useCallback, useEffect, useState } from "react";
import { Send, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { REQUEST_TYPES, SERVICES, BUDGETS, TIMELINES, CLIENT_STATUS, type ClientRequest } from "@/lib/client-requests";

const field = "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-base sm:text-sm text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/40";
const label = "block text-sm font-medium text-gray-700 mb-1.5";
const card = "bg-white rounded-2xl border border-gray-200 shadow-sm";

export default function ClientRequestsPage() {
  const [items, setItems] = useState<ClientRequest[] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [sent, setSent] = useState(false);

  const load = useCallback(() => {
    fetch("/api/client/requests").then(r => r.json())
      .then(p => (p.success ? setItems(p.data) : setLoadError(p.error ?? "Failed to load requests")))
      .catch(() => setLoadError("Network error. Please refresh."));
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true); setError("");
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/client/requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const p = await res.json();
      if (p.success) { setShowForm(false); setSent(true); load(); }
      else setError(p.error ?? "Failed to send request");
    } catch { setError("Network error. Try again."); }
    finally { setSaving(false); }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[800px] mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-gray-900">Requests</h1>
          <p className="text-gray-500 text-sm">Ask for a new project or help with an existing one.</p>
        </div>
        {!showForm && (
          <button onClick={() => { setShowForm(true); setSent(false); setError(""); }}
            className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700">
            <Plus className="w-4 h-4" /> New request
          </button>
        )}
      </div>

      {sent && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">Request sent. We will get back to you soon.</div>}

      {showForm && (
        <form onSubmit={submit} className={cn(card, "p-4 sm:p-6 space-y-4")}>
          <div className="grid sm:grid-cols-2 gap-4">
            <label><span className={label}>Request type</span>
              <select name="type" className={field}>
                {Object.entries(REQUEST_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label><span className={label}>Service</span>
              <select name="service" className={field}>
                {Object.entries(SERVICES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>
          <label className="block"><span className={label}>Title</span>
            <input name="title" className={field} required minLength={3} maxLength={120} placeholder="e.g. Online store for our products" />
          </label>
          <label className="block"><span className={label}>Details</span>
            <textarea name="details" className={field} required minLength={10} maxLength={5000} rows={5} placeholder="What do you need? Any features, examples or deadlines?" />
          </label>
          <div className="grid sm:grid-cols-2 gap-4">
            <label><span className={label}>Budget</span>
              <select name="budget" className={field}>{BUDGETS.map(b => <option key={b}>{b}</option>)}</select>
            </label>
            <label><span className={label}>Timeline</span>
              <select name="timeline" className={field}>{TIMELINES.map(t => <option key={t}>{t}</option>)}</select>
            </label>
          </div>
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          <div className="flex gap-3">
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={saving} className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-purple-600 py-3 text-sm font-semibold text-white hover:bg-purple-700 disabled:opacity-60">
              <Send className="w-4 h-4" /> {saving ? "Sending…" : "Send request"}
            </button>
          </div>
        </form>
      )}

      {loadError && <div className="text-red-600">{loadError}</div>}
      {!items && !loadError && <div className="text-gray-600">Loading…</div>}
      {items && items.length === 0 && !showForm && <div className={cn(card, "py-16 text-center text-gray-600 text-sm")}>You have not sent any requests yet.</div>}
      <div className="space-y-3">
        {items?.map(r => {
          const [heading, ...rest] = r.project_details.split("\n");
          const status = CLIENT_STATUS[r.status] ?? CLIENT_STATUS.new;
          return (
            <article key={r.id} className={cn(card, "p-4 sm:p-5")}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 break-words text-sm font-semibold text-gray-900">{heading}</h2>
                <span className={cn("shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium", status.tone)}>{status.label}</span>
              </div>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-gray-600">{rest.join("\n").trim()}</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                <span>{SERVICES[r.service_needed as keyof typeof SERVICES] ?? r.service_needed}</span>
                {r.budget_range && <span>{r.budget_range}</span>}
                {r.timeline && <span>{r.timeline}</span>}
                <span>Sent {new Date(r.created_at).toLocaleDateString()}</span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

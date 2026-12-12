"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ClientPublic } from "@/types/dashboard";

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
      <input {...props} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500/40" />
    </div>
  );
}

export default function ClientProfilePage() {
  const [client, setClient] = useState<ClientPublic | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/client/profile").then(r => r.json())
      .then(p => (p.success ? setClient(p.data) : setMsg({ ok: false, text: p.error ?? "Failed to load profile" })))
      .catch(() => setMsg({ ok: false, text: "Network error. Please refresh." }));
  }, []);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true); setMsg(null);
    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      const res = await fetch("/api/client/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const p = await res.json();
      setMsg({ ok: !!p.success, text: p.success ? "Profile updated" : (p.error ?? "Update failed") });
    } catch { setMsg({ ok: false, text: "Network error. Try again." }); }
    finally { setSaving(false); }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[600px] mx-auto">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-gray-900 mb-8">Profile</h1>
      {!client ? <div className="text-gray-600">{msg?.text ?? "Loading…"}</div> : (
        <form onSubmit={submit} className="bg-white shadow-sm rounded-2xl border border-gray-200 p-6 space-y-4">
          <div className="text-sm text-gray-500">Signed in as <span className="text-gray-700">{client.email}</span></div>
          <Field name="name" label="Full Name" defaultValue={client.name} required />
          <Field name="company" label="Company" defaultValue={client.company ?? ""} />
          <Field name="phone" label="Phone" defaultValue={client.phone ?? ""} />
          <Field name="address" label="Address" defaultValue={client.address ?? ""} />
          <Field name="city" label="City" defaultValue={client.city ?? ""} />
          <Field name="country" label="Country" defaultValue={client.country ?? ""} />
          {msg && <div className={`text-xs rounded-lg px-3 py-2 border ${msg.ok ? "text-emerald-600 bg-emerald-500/10 border-emerald-500/20" : "text-red-600 bg-red-500/10 border-red-500/20"}`}>{msg.text}</div>}
          <Button type="submit" loading={saving} className="w-full justify-center">Save changes</Button>
        </form>
      )}
    </div>
  );
}

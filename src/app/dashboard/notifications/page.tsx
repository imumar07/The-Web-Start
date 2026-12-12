"use client";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import type { Notification } from "@/types/dashboard";

export default function ClientNotificationsPage() {
  const [items, setItems] = useState<Notification[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    fetch("/api/client/notifications").then(r => r.json())
      .then(p => (p.success ? setItems(p.data) : setError(p.error ?? "Failed to load notifications")))
      .catch(() => setError("Network error. Please refresh."));
  }, []);
  useEffect(() => { load(); }, [load]);

  const markAllRead = async () => {
    await fetch("/api/client/notifications", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    load();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[800px] mx-auto">
      <div className="flex items-end justify-between mb-8">
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-gray-900">Notifications</h1>
        {items?.some(n => !n.is_read) && <button onClick={markAllRead} className="text-sm text-purple-600 hover:text-purple-700">Mark all read</button>}
      </div>
      {error && <div className="text-red-600">{error}</div>}
      {!items && !error && <div className="text-gray-600">Loading…</div>}
      {items && items.length === 0 && <div className="bg-white shadow-sm rounded-2xl border border-gray-200 py-16 text-center text-gray-600">You&apos;re all caught up.</div>}
      <div className="space-y-3">
        {items?.map(n => {
          const body = (
            <div className={`bg-white shadow-sm rounded-2xl border p-4 ${n.is_read ? "border-gray-200" : "border-purple-400"}`}>
              <div className="flex justify-between gap-3">
                <div className="text-gray-900 text-sm font-medium">{n.title}</div>
                <div className="text-xs text-gray-400 whitespace-nowrap">{new Date(n.created_at).toLocaleDateString()}</div>
              </div>
              <div className="text-gray-600 text-sm mt-1">{n.body}</div>
            </div>
          );
          return n.link ? <Link key={n.id} href={n.link}>{body}</Link> : <div key={n.id}>{body}</div>;
        })}
      </div>
    </div>
  );
}

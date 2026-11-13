"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { ClientStats, Project, InvoiceWithClient, Notification } from "@/types/dashboard";

interface DashboardData {
  referralStats?: { count: number; pending: number; paid: number };
  stats: ClientStats;
  projects: Project[];
  invoices: InvoiceWithClient[];
  notifications: Notification[];
}

export default function DashboardHome() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/client/dashboard")
      .then(r => r.json())
      .then(p => (p.success ? setData(p.data) : setError(p.error ?? "Failed to load dashboard")))
      .catch(() => setError("Network error. Please refresh."));
  }, []);

  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!data) return <div className="p-8 text-gray-600">Loading…</div>;

  const { stats, projects, invoices, notifications, referralStats } = data;
  const cards = [
    { label: "Active projects",    value: stats.activeProjects },
    { label: "Completed projects", value: stats.completedProjects },
    { label: "Unpaid invoices",    value: stats.unpaidInvoices },
    { label: "Total paid",         value: `₹${Number(stats.totalPaid ?? 0).toLocaleString()}` },
  ];
  const referralCards = [
    { label: "People referred",    value: referralStats?.count ?? 0 },
    { label: "Pending commission", value: `₹${(referralStats?.pending ?? 0).toLocaleString()}` },
    { label: "Commission earned",  value: `₹${(referralStats?.paid ?? 0).toLocaleString()}` },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-[1200px] mx-auto space-y-8">
      <div>
        <h1 className="font-display font-bold text-3xl text-gray-900">Overview</h1>
        <p className="text-gray-500 text-sm">Your projects, invoices and updates at a glance.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => (
          <div key={c.label} className="bg-white shadow-sm rounded-2xl border border-gray-200 p-5">
            <div className="text-2xl font-bold text-gray-900">{c.value}</div>
            <div className="text-xs text-gray-500 mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900 text-sm">Referrals &amp; commission</h2>
          <Link href="/dashboard/referrals" className="text-xs text-purple-600 hover:text-purple-700">View all</Link>
        </div>
        <div className="grid grid-cols-3 gap-4">
          {referralCards.map(c => (
            <div key={c.label} className="bg-white shadow-sm rounded-2xl border border-gray-200 p-5">
              <div className="text-xl sm:text-2xl font-bold text-gray-900">{c.value}</div>
              <div className="text-xs text-gray-500 mt-1">{c.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="Recent projects" href="/dashboard/projects">
          {projects.length === 0 ? <Empty text="No projects yet." /> : projects.map(p => (
            <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="block px-4 py-3 hover:bg-gray-50">
              <div className="flex items-center justify-between gap-3">
                <span className="text-gray-900 text-sm truncate">{p.title}</span>
                <StatusBadge status={p.status} />
              </div>
              <div className="h-1.5 rounded-full bg-gray-200 mt-2 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500" style={{ width: `${p.progress}%` }} />
              </div>
            </Link>
          ))}
        </Section>

        <Section title="Recent invoices" href="/dashboard/invoices">
          {invoices.length === 0 ? <Empty text="No invoices yet." /> : invoices.map(i => (
            <Link key={i.id} href={`/dashboard/invoices/${i.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-gray-50">
              <div>
                <div className="font-mono text-sm text-gray-900">{i.invoice_no}</div>
                <div className="text-xs text-gray-500">{i.currency} {i.total.toLocaleString()}</div>
              </div>
              <StatusBadge status={i.status} />
            </Link>
          ))}
        </Section>
      </div>

      <Section title="Latest notifications" href="/dashboard/notifications">
        {notifications.length === 0 ? <Empty text="No notifications." /> : notifications.slice(0, 5).map(n => (
          <div key={n.id} className="px-4 py-3">
            <div className="text-sm text-gray-900">{n.title}</div>
            <div className="text-xs text-gray-500">{n.body}</div>
          </div>
        ))}
      </Section>
    </div>
  );
}

function Section({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <div className="bg-white shadow-sm rounded-2xl border border-gray-200 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <h2 className="font-semibold text-gray-900 text-sm">{title}</h2>
        <Link href={href} className="text-xs text-purple-600 hover:text-purple-700">View all</Link>
      </div>
      <div className="divide-y divide-gray-100">{children}</div>
    </div>
  );
}
function Empty({ text }: { text: string }) {
  return <div className="px-4 py-8 text-center text-sm text-gray-500">{text}</div>;
}

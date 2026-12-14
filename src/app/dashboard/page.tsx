"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FolderKanban, CheckCircle2, FileText, Wallet, Bell, Gift, ArrowRight, AlertCircle, MessageCircle, Send,
} from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { cn } from "@/lib/utils";
import { PORTAL_FEATURES } from "@/lib/portal-features";
import type { ClientStats, Project, InvoiceWithClient, Notification } from "@/types/dashboard";

interface DashboardData {
  outstanding?: { amount: number; overdue: number };
  referralStats?: { count: number; pending: number; paid: number };
  stats: ClientStats;
  projects: Project[];
  invoices: InvoiceWithClient[];
  notifications: Notification[];
}

const rupees = (n: number) => `₹${Number(n ?? 0).toLocaleString("en-IN")}`;
const shortDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const card = "bg-white rounded-2xl border border-gray-200 shadow-sm";

export default function DashboardHome() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/client/dashboard")
      .then(r => r.json())
      .then(p => (p.success ? setData(p.data) : setError(p.error ?? "Failed to load dashboard")))
      .catch(() => setError("Network error. Please refresh."));
    // The greeting is optional, so a failure here is ignored
    fetch("/api/client/profile")
      .then(r => r.json())
      .then(p => p.success && setName(p.data.name))
      .catch(() => {});
  }, []);

  if (error) return <div className="p-8 text-red-600">{error}</div>;
  if (!data) return <Skeleton />;

  const { stats, projects, invoices, notifications, referralStats, outstanding } = data;
  const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");

  const cards = [
    { label: "Active projects",    value: stats.activeProjects,    icon: FolderKanban, tone: "bg-purple-50 text-purple-600",   href: "/dashboard/projects" },
    { label: "Completed projects", value: stats.completedProjects, icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-600", href: "/dashboard/projects" },
    { label: "Unpaid invoices",    value: stats.unpaidInvoices,    icon: FileText,     tone: "bg-amber-50 text-amber-600",     href: "/dashboard/invoices" },
    { label: "Total paid",         value: rupees(stats.totalPaid), icon: Wallet,       tone: "bg-cyan-50 text-cyan-600",       href: "/dashboard/invoices" },
  ].filter(c => PORTAL_FEATURES.invoices || !c.href.endsWith("/invoices"));
  const referralCards = [
    { label: "People referred", value: referralStats?.count ?? 0 },
    { label: "Pending",         value: rupees(referralStats?.pending ?? 0) },
    { label: "Earned",          value: rupees(referralStats?.paid ?? 0) },
  ];

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="p-4 sm:p-4 sm:p-6 lg:p-8 max-w-[1200px] mx-auto space-y-6">
        <header className="rounded-3xl bg-gradient-to-br from-[#2e1065] via-[#5b21b6] to-[#0891b2] p-6 sm:p-8 text-white flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl">
              Welcome back{name ? `, ${name}` : ""}
            </h1>
            <p className="text-sm text-white/80 mt-1">Your projects, invoices and updates at a glance.</p>
          </div>
          <div className="flex flex-wrap gap-2">
          {PORTAL_FEATURES.requests && (
            <Link href="/dashboard/requests"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-purple-800 hover:bg-purple-50 transition-colors">
              <Send className="w-4 h-4" /> Request a service
            </Link>
          )}
          {whatsapp && (
            <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-purple-800 hover:bg-purple-50 transition-colors">
              <MessageCircle className="w-4 h-4" /> Message us
            </a>
          )}
          </div>
        </header>

        {PORTAL_FEATURES.invoices && outstanding && outstanding.amount > 0 && (
          <Link href="/dashboard/invoices"
            className={cn("flex items-center gap-3 rounded-2xl border p-4 transition-colors",
              outstanding.overdue ? "bg-red-50 border-red-200 text-red-800 hover:bg-red-100" : "bg-amber-50 border-amber-200 text-amber-900 hover:bg-amber-100")}>
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="text-sm flex-1">
              <strong>{rupees(outstanding.amount)}</strong> is due
              {outstanding.overdue > 0 && ` (${outstanding.overdue} overdue)`}
            </span>
            <span className="text-sm font-semibold inline-flex items-center gap-1">Review <ArrowRight className="w-4 h-4" /></span>
          </Link>
        )}

        <div className={cn("grid grid-cols-2 gap-3 sm:gap-4", cards.length > 2 && "lg:grid-cols-4")}>
          {cards.map(({ label, value, icon: Icon, tone, href }) => (
            <Link key={label} href={href} className={cn(card, "p-4 sm:p-5 hover:border-purple-300 hover:shadow-md transition-all")}>
              <span className={cn("inline-flex w-10 h-10 items-center justify-center rounded-xl", tone)}>
                <Icon className="w-5 h-5" />
              </span>
              <div className="text-2xl font-bold text-gray-900 mt-3 break-words">{value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{label}</div>
            </Link>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            <Section title="Recent projects" icon={FolderKanban} href="/dashboard/projects">
              {projects.length === 0 ? <Empty icon={FolderKanban} text="Your projects will appear here." /> : projects.map(p => (
                <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="block px-5 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-gray-900 text-sm font-medium truncate">{p.title}</span>
                    <StatusBadge light status={p.status} />
                  </div>
                  {PORTAL_FEATURES.progress && <div className="flex items-center gap-3 mt-2.5">
                    <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-cyan-500" style={{ width: `${p.progress}%` }} />
                    </div>
                    <span className="text-xs font-medium text-gray-600 w-9 text-right">{p.progress}%</span>
                  </div>}
                  {p.due_date && <div className="text-xs text-gray-500 mt-1.5">Due {shortDate(p.due_date)}</div>}
                </Link>
              ))}
            </Section>

            {PORTAL_FEATURES.invoices && <Section title="Recent invoices" icon={FileText} href="/dashboard/invoices">
              {invoices.length === 0 ? <Empty icon={FileText} text="No invoices yet." /> : invoices.map(i => (
                <Link key={i.id} href={`/dashboard/invoices/${i.id}`} className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-gray-50">
                  <div>
                    <div className="font-mono text-sm text-gray-900">{i.invoice_no}</div>
                    <div className="text-xs text-gray-500">{i.currency} {i.total.toLocaleString("en-IN")}</div>
                  </div>
                  <StatusBadge light status={i.status} />
                </Link>
              ))}
            </Section>}
          </div>

          <div className="space-y-6">
            <Section title="Latest updates" icon={Bell} href="/dashboard/notifications">
              {notifications.length === 0 ? <Empty icon={Bell} text="You're all caught up." /> : notifications.slice(0, 5).map(n => (
                <div key={n.id} className="flex gap-3 px-5 py-3.5">
                  <span className={cn("mt-1.5 w-2 h-2 rounded-full shrink-0", n.is_read ? "bg-gray-200" : "bg-purple-500")} />
                  <div className="min-w-0">
                    <div className="text-sm text-gray-900 font-medium">{n.title}</div>
                    <div className="text-xs text-gray-500 break-words">{n.body}</div>
                    <div className="text-[11px] text-gray-400 mt-1">{shortDate(n.created_at)}</div>
                  </div>
                </div>
              ))}
            </Section>

            <div className={cn(card, "p-5")}>
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-purple-600" />
                <h2 className="font-semibold text-gray-900 text-sm">Refer &amp; earn</h2>
              </div>
              <div className="grid grid-cols-3 gap-2 mt-4">
                {referralCards.map(c => (
                  <div key={c.label} className="rounded-xl bg-purple-50 px-2 py-3 text-center">
                    <div className="text-base font-bold text-gray-900 break-words">{c.value}</div>
                    <div className="text-[11px] text-gray-600 mt-0.5">{c.label}</div>
                  </div>
                ))}
              </div>
              <Link href="/dashboard/referrals" className="mt-4 flex items-center justify-center gap-1 rounded-xl border border-purple-200 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50">
                View referrals <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type Icon = React.ComponentType<{ className?: string }>;

function Section({ title, icon: Icon, href, children }: { title: string; icon: Icon; href: string; children: React.ReactNode }) {
  return (
    <section className={cn(card, "overflow-hidden")}>
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-200">
        <h2 className="flex items-center gap-2 font-semibold text-gray-900 text-sm">
          <Icon className="w-4 h-4 text-purple-600" /> {title}
        </h2>
        <Link href={href} className="text-xs font-medium text-purple-600 hover:text-purple-700">View all</Link>
      </div>
      <div className="divide-y divide-gray-100">{children}</div>
    </section>
  );
}

function Empty({ icon: Icon, text }: { icon: Icon; text: string }) {
  return (
    <div className="px-5 py-10 text-center text-sm text-gray-500">
      <Icon className="w-6 h-6 mx-auto mb-2 text-gray-300" />
      {text}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="p-4 sm:p-4 sm:p-6 lg:p-8 max-w-[1200px] mx-auto space-y-6 animate-pulse" aria-label="Loading">
      <div className="h-28 rounded-3xl bg-gray-100" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map(i => <div key={i} className="h-32 rounded-2xl bg-gray-100" />)}
      </div>
      <div className="h-64 rounded-2xl bg-gray-100" />
    </div>
  );
}

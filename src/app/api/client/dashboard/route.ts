import { NextRequest } from "next/server";
import { getDB, ok, err, getClientId } from "@/lib/api-helpers";
import { getClientReferrals } from "@/lib/db-referrals";
import { hideInternalNotes } from "@/lib/client-safe";
import { getClientStats, getClientProjects, getAllInvoices, getNotifications } from "@/lib/db-dashboard";


export async function GET(request: NextRequest) {
  try {
    const clientId = getClientId(request);
    const db = getDB();
    const [stats, projects, invoices, notifications] = await Promise.all([
      getClientStats(db, clientId),
      getClientProjects(db, clientId),
      getAllInvoices(db, { clientId }),
      getNotifications(db, request.headers.get("x-client-email") ?? "", false),
    ]);
    // Balance still owed across every unpaid invoice, not only the recent five shown
    const due = invoices.filter(i => ["sent", "viewed", "partial", "overdue"].includes(i.status));
    const outstanding = {
      amount: due.reduce((t, i) => t + i.total - (i.amount_paid ?? 0), 0),
      overdue: due.filter(i => i.status === "overdue").length,
    };
    // Referral totals; don't break the dashboard if the referrals table isn't migrated yet
    const referrals = await getClientReferrals(db, clientId).catch(() => []);
    const sum = (st: string) => referrals.filter(r => r.status === st).reduce((t, r) => t + r.commission_amount, 0);
    const referralStats = { count: referrals.length, pending: sum("pending"), paid: sum("paid") };
    return ok({ outstanding, referralStats, stats, projects: projects.slice(0, 5).map(hideInternalNotes), invoices: invoices.slice(0, 5), notifications: notifications.slice(0, 10) });
  } catch { return err("Failed", 500); }
}

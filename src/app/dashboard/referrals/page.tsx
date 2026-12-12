"use client";
import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { Referral } from "@/types/referral";

type ClientReferral = Omit<Referral, "notes">;
interface Data { referrals: ClientReferral[]; totals: { pending: number; paid: number; count: number } }

const inr = (n: number) => `₹${n.toLocaleString()}`;

export default function ClientReferralsPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/client/referrals").then(r => r.json())
      .then(p => (p.success ? setData(p.data) : setError(p.error ?? "Failed to load referrals")))
      .catch(() => setError("Network error. Please refresh."));
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1000px] mx-auto">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-gray-900 mb-1">Referrals &amp; Commission</h1>
      <p className="text-gray-500 text-sm mb-8">Earn a commission when someone you refer becomes a client.</p>
      {error && <div className="text-red-600">{error}</div>}
      {!data && !error && <div className="text-gray-600">Loading…</div>}
      {data && (
        <>
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-8">
            {[
              { label: "Referrals", value: data.totals.count },
              { label: "Pending commission", value: inr(data.totals.pending) },
              { label: "Commission paid", value: inr(data.totals.paid) },
            ].map(c => (
              <div key={c.label} className="bg-white shadow-sm rounded-2xl border border-gray-200 p-3 sm:p-5">
                <div className="text-base sm:text-2xl break-words font-bold text-gray-900">{c.value}</div>
                <div className="text-xs text-gray-500 mt-1">{c.label}</div>
              </div>
            ))}
          </div>

          <div className="bg-white shadow-sm rounded-2xl border border-gray-200 overflow-x-auto">
            {data.referrals.length === 0 ? (
              <div className="py-16 text-center text-gray-600 text-sm">No referrals yet. Refer someone to start earning.</div>
            ) : (
              <>
              <ul className="md:hidden divide-y divide-gray-100">
                {data.referrals.map(r => (
                  <li key={r.id} className="p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-medium text-gray-900 break-words min-w-0">{r.referred_name}</span>
                      <StatusBadge light status={r.status} />
                    </div>
                    <div className="flex items-center justify-between gap-3 mt-2 text-xs text-gray-500">
                      <span>{new Date(r.referral_date).toLocaleDateString()}{r.paid_date && ` · Paid ${new Date(r.paid_date).toLocaleDateString()}`}</span>
                      <span className="text-sm font-semibold text-gray-900">{inr(r.commission_amount)}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <table className="hidden md:table min-w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-4 py-3">Referred</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Commission</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Paid on</th>
                  </tr>
                </thead>
                <tbody>
                  {data.referrals.map(r => (
                    <tr key={r.id} className="border-t border-gray-100">
                      <td className="px-4 py-3 text-gray-900">{r.referred_name}</td>
                      <td className="px-4 py-3 text-gray-600">{new Date(r.referral_date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 font-semibold text-gray-900">{inr(r.commission_amount)}</td>
                      <td className="px-4 py-3"><StatusBadge light status={r.status} /></td>
                      <td className="px-4 py-3 text-gray-600">{r.paid_date ? new Date(r.paid_date).toLocaleDateString() : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

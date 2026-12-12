"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import type { InvoiceWithClient } from "@/types/dashboard";

export default function DashboardInvoicesPage() {
  const [invoices, setInvoices] = useState<InvoiceWithClient[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadInvoices = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/client/invoices");
        const payload = await res.json();
        if (payload.success) {
          setInvoices(payload.data);
        }
      } finally {
        setLoading(false);
      }
    };
    loadInvoices();
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1200px] mx-auto">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-gray-900">Invoices</h1>
          <p className="text-gray-500 text-sm">Track all invoices sent to your account and view payment details.</p>
        </div>
        <div className="text-right text-sm text-gray-600">{loading ? "Loading invoices..." : `${invoices.length} invoice${invoices.length === 1 ? "" : "s"}`}</div>
      </div>

      <div className="bg-white shadow-sm rounded-3xl border border-gray-200 p-3 sm:p-5">
        {loading ? (
          <div className="py-20 text-center text-gray-600">Loading invoices…</div>
        ) : !invoices.length ? (
          <div className="py-20 text-center text-gray-600">No invoices found yet.</div>
        ) : (
          <>
          <div className="md:hidden space-y-3">
            {invoices.map(invoice => (
              <Link key={invoice.id} href={`/dashboard/invoices/${invoice.id}`} className="block rounded-2xl border border-gray-200 p-4 active:bg-gray-50">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-sm text-gray-900">{invoice.invoice_no}</span>
                  <StatusBadge light status={invoice.status} />
                </div>
                <div className="text-xs text-gray-500 mt-1">{invoice.project_title ?? "General invoice"}</div>
                <div className="flex items-end justify-between gap-3 mt-3">
                  <div>
                    <div className="text-base font-semibold text-gray-900">{invoice.currency} {invoice.total.toLocaleString()}</div>
                    <div className="text-xs text-emerald-600">Paid {invoice.currency} {invoice.amount_paid.toLocaleString()}</div>
                  </div>
                  <div className="text-xs text-gray-500">Due {new Date(invoice.due_date).toLocaleDateString()}</div>
                </div>
              </Link>
            ))}
          </div>
          <div className="hidden md:block overflow-x-auto rounded-3xl border border-gray-200">
            <table className="min-w-full text-left">
              <thead className="bg-gray-50 text-xs uppercase tracking-[0.12em] text-gray-500">
                <tr>
                  <th className="px-4 py-4">Invoice</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">Amount</th>
                  <th className="px-4 py-4">Paid</th>
                  <th className="px-4 py-4">Due</th>
                  <th className="px-4 py-4">Details</th>
                </tr>
              </thead>
              <tbody>
                {invoices.map(invoice => (
                  <tr key={invoice.id} className="border-t border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <div className="font-mono text-sm text-gray-900">{invoice.invoice_no}</div>
                      <div className="text-xs text-gray-500">{invoice.project_title ?? "General invoice"}</div>
                    </td>
                    <td className="px-4 py-4">
                      <StatusBadge light status={invoice.status} />
                    </td>
                    <td className="px-4 py-4 text-sm font-semibold text-gray-900">{invoice.currency} {invoice.total.toLocaleString()}</td>
                    <td className="px-4 py-4 text-sm text-emerald-600">{invoice.currency} {invoice.amount_paid.toLocaleString()}</td>
                    <td className="px-4 py-4 text-sm text-gray-600">{new Date(invoice.due_date).toLocaleDateString()}</td>
                    <td className="px-4 py-4">
                      <Link href={`/dashboard/invoices/${invoice.id}`} className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-900 transition hover:bg-gray-100">
                        View details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </div>
    </div>
  );
}

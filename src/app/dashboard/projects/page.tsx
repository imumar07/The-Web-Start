"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PORTAL_FEATURES } from "@/lib/portal-features";
import type { Project } from "@/types/dashboard";

export default function ClientProjectsPage() {
  const [projects, setProjects] = useState<Project[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/client/projects").then(r => r.json())
      .then(p => (p.success ? setProjects(p.data) : setError(p.error ?? "Failed to load projects")))
      .catch(() => setError("Network error. Please refresh."));
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1200px] mx-auto">
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-gray-900 mb-1">Projects</h1>
      <p className="text-gray-500 text-sm mb-8">Track progress on everything we&apos;re building for you.</p>
      {error && <div className="text-red-600">{error}</div>}
      {!projects && !error && <div className="text-gray-600">Loading…</div>}
      {projects && projects.length === 0 && <div className="bg-white shadow-sm rounded-2xl border border-gray-200 py-16 text-center text-gray-600">No projects yet.</div>}
      <div className="grid md:grid-cols-2 gap-4">
        {projects?.map(p => (
          <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="bg-white shadow-sm rounded-2xl border border-gray-200 p-5 hover:bg-gray-50 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-gray-900 font-semibold">{p.title}</div>
                <div className="text-xs text-gray-500 mt-0.5">{p.service_type}</div>
              </div>
              <StatusBadge light status={p.status} />
            </div>
            {PORTAL_FEATURES.progress && <div className="flex items-center gap-3 mt-4">
              <div className="flex-1 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500" style={{ width: `${p.progress}%` }} />
              </div>
              <span className="text-xs text-gray-600">{p.progress}%</span>
            </div>}
            {p.due_date && <div className="text-xs text-gray-500 mt-3">Due {new Date(p.due_date).toLocaleDateString()}</div>}
          </Link>
        ))}
      </div>
    </div>
  );
}

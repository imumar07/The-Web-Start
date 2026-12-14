"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Circle, ExternalLink, FileText } from "lucide-react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PORTAL_FEATURES } from "@/lib/portal-features";
import type { Project, Milestone, ProjectFile } from "@/types/dashboard";

type Detail = Project & { milestones: Milestone[]; files: ProjectFile[] };

export default function ClientProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Detail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/client/projects/${id}`).then(r => r.json())
      .then(p => (p.success ? setProject(p.data) : setError(p.error ?? "Failed to load project")))
      .catch(() => setError("Network error. Please refresh."));
  }, [id]);

  if (error) return <div className="p-8"><div className="text-red-600 mb-3">{error}</div><Link href="/dashboard/projects" className="text-purple-600 text-sm">← Back to projects</Link></div>;
  if (!project) return <div className="p-8 text-gray-600">Loading…</div>;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-[1000px] mx-auto space-y-6">
      <Link href="/dashboard/projects" className="text-purple-600 text-sm">← Back to projects</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-gray-900">{project.title}</h1>
          <p className="text-gray-500 text-sm mt-1">{project.service_type}</p>
        </div>
        <StatusBadge light status={project.status} />
      </div>
      {project.description && <p className="text-gray-700 text-sm">{project.description}</p>}

      {(PORTAL_FEATURES.progress || project.start_date || project.due_date || project.live_url) && (
      <div className="bg-white shadow-sm rounded-2xl border border-gray-200 p-5">
        {PORTAL_FEATURES.progress && <>
        <div className="flex justify-between text-sm text-gray-600 mb-2"><span>Progress</span><span>{project.progress}%</span></div>
        <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-purple-500 to-cyan-500" style={{ width: `${project.progress}%` }} />
        </div>
        </>}
        <div className={`flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500 ${PORTAL_FEATURES.progress ? "mt-4" : ""}`}>
          {project.start_date && <span>Started {new Date(project.start_date).toLocaleDateString()}</span>}
          {project.due_date && <span>Due {new Date(project.due_date).toLocaleDateString()}</span>}
          {project.live_url && <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="text-purple-600 inline-flex items-center gap-1">Live site <ExternalLink className="w-3 h-3" /></a>}
        </div>
      </div>
      )}

      {project.client_notes && (
        <div className="bg-white shadow-sm rounded-2xl border border-gray-200 p-5">
          <h2 className="text-gray-900 font-semibold text-sm mb-2">Notes</h2>
          <p className="text-gray-600 text-sm whitespace-pre-wrap">{project.client_notes}</p>
        </div>
      )}

      <div className="bg-white shadow-sm rounded-2xl border border-gray-200 p-5">
        <h2 className="text-gray-900 font-semibold text-sm mb-3">Milestones</h2>
        {project.milestones.length === 0 ? <p className="text-gray-500 text-sm">No milestones yet.</p> : (
          <ul className="space-y-3">
            {project.milestones.map(m => (
              <li key={m.id} className="flex gap-3">
                {m.completed ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> : <Circle className="w-5 h-5 text-gray-400 shrink-0" />}
                <div>
                  <div className={m.completed ? "text-gray-600 line-through text-sm" : "text-gray-900 text-sm"}>{m.title}</div>
                  {m.due_date && <div className="text-xs text-gray-500">Due {new Date(m.due_date).toLocaleDateString()}</div>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {project.files.length > 0 && (
        <div className="bg-white shadow-sm rounded-2xl border border-gray-200 p-5">
          <h2 className="text-gray-900 font-semibold text-sm mb-3">Files</h2>
          <ul className="space-y-2">
            {project.files.map(f => (
              <li key={f.id}>
                <a href={f.file_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700">
                  <FileText className="w-4 h-4" /> {f.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

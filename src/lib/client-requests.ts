// Requests sent from the client portal are stored in project_inquiries, so they show up in
// Admin > Submissions > Inquiries next to website enquiries. `how_found` records which client sent them.
export const PORTAL_PREFIX = "portal:";

export const REQUEST_TYPES = { new_project: "New project", service_request: "Service request" } as const;
export const SERVICES = {
  "full-stack-development": "Full-Stack Development",
  "wordpress-development": "WordPress Development",
  "ui-ux-design": "UI/UX Design",
  seo: "SEO",
  "social-media-marketing": "Social Media Marketing",
  branding: "Branding",
  multiple: "Several / not sure",
} as const;
export const BUDGETS = ["Not sure yet", "Under ₹25,000", "₹25,000 - ₹50,000", "₹50,000 - ₹1,00,000", "Above ₹1,00,000"] as const;
export const TIMELINES = ["Flexible", "As soon as possible", "Within 1 month", "1 - 3 months"] as const;

// What the client sees for each status the admin picks
export const CLIENT_STATUS: Record<string, { label: string; tone: string }> = {
  new:       { label: "Received",      tone: "bg-purple-50 text-purple-700 border-purple-200" },
  contacted: { label: "In discussion", tone: "bg-blue-50 text-blue-700 border-blue-200" },
  proposal:  { label: "Proposal sent", tone: "bg-amber-50 text-amber-700 border-amber-200" },
  won:       { label: "Accepted",      tone: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  lost:      { label: "Closed",        tone: "bg-gray-100 text-gray-700 border-gray-200" },
};

export interface ClientRequest {
  id: number;
  service_needed: string;
  budget_range: string | null;
  timeline: string | null;
  project_details: string;
  status: string;
  created_at: string;
}

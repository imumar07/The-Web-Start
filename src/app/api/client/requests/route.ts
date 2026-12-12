import { NextRequest } from "next/server";
import { z } from "zod";
import { getDB, ok, err, getClientId } from "@/lib/api-helpers";
import { createProjectInquiry } from "@/lib/db";
import { getClientById, createNotification } from "@/lib/db-dashboard";
import { sendInquiryNotification } from "@/lib/resend";
import { PORTAL_PREFIX, REQUEST_TYPES, SERVICES, BUDGETS, TIMELINES, type ClientRequest } from "@/lib/client-requests";

// Stops one account from flooding the inbox
const MAX_OPEN = 10;

// The alert email is HTML, so typed text is escaped before it goes in
const escapeHtml = (v: string) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const schema = z.object({
  type:     z.enum(Object.keys(REQUEST_TYPES) as [keyof typeof REQUEST_TYPES]),
  service:  z.enum(Object.keys(SERVICES) as [keyof typeof SERVICES]),
  title:    z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  details:  z.string().trim().min(10, "Please describe what you need (at least 10 characters)").max(5000),
  budget:   z.enum(BUDGETS),
  timeline: z.enum(TIMELINES),
});

export async function GET(request: NextRequest) {
  try {
    // Columns are listed on purpose: admin_notes and ip_address must never reach the client
    const { results } = await getDB()
      .prepare("SELECT id,service_needed,budget_range,timeline,project_details,status,created_at FROM project_inquiries WHERE how_found=? ORDER BY created_at DESC, id DESC")
      .bind(PORTAL_PREFIX + getClientId(request))
      .all<ClientRequest>();
    return ok(results ?? []);
  } catch { return err("Failed to load requests", 500); }
}

export async function POST(request: NextRequest) {
  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input", 400);

    const db = getDB();
    const clientId = getClientId(request);
    const client = await getClientById(db, clientId);
    if (!client || client.status !== "active") return err("Account is not active. Contact support.", 403);

    const open = await db
      .prepare("SELECT COUNT(*) as cnt FROM project_inquiries WHERE how_found=? AND status='new'")
      .bind(PORTAL_PREFIX + clientId)
      .first<{ cnt: number }>();
    if ((open?.cnt ?? 0) >= MAX_OPEN) return err("You have several requests waiting for a reply. We will get back to you soon.", 429);

    const { type, service, title, details, budget, timeline } = parsed.data;
    const inquiry = {
      name: client.name,
      email: client.email,
      service_needed: service,
      project_details: `[${REQUEST_TYPES[type]}] ${title}\n\n${details}`,
    };
    await createProjectInquiry(db, {
      ...inquiry,
      phone: client.phone ?? null,
      company: client.company ?? null,
      budget_range: budget,
      timeline,
      reference_urls: null,
      how_found: PORTAL_PREFIX + clientId,
      ip_address: null,
    });

    // The request is already saved, so a failed alert must not show the client an error
    try {
      await createNotification(db, {
        recipient: "admin", type: "message",
        title: `${REQUEST_TYPES[type]} from ${client.name}`,
        body: title, link: "/admin/submissions",
      });
      await sendInquiryNotification({ ...inquiry, name: escapeHtml(client.name), project_details: escapeHtml(inquiry.project_details), budget_range: budget, timeline } as unknown as Parameters<typeof sendInquiryNotification>[0]);
    } catch { /* alerts are optional */ }

    return ok({ message: "Request sent" }, 201);
  } catch { return err("Failed to send request", 500); }
}

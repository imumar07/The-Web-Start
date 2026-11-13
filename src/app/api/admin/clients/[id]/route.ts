import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { getDB, ok, err } from "@/lib/api-helpers";
import { getClientById, updateClient, deleteClient } from "@/lib/db-dashboard";


export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const client = await getClientById(getDB(), Number(id));
    if (!client) return err("Not found", 404);
    return ok(client);
  } catch { return err("Failed", 500); }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { password, ...body } = await request.json() as { password?: unknown } & Record<string, unknown>;
    const db = getDB();
    const clientId = Number(id);

    // Optional password change by admin (blank = keep current)
    if (typeof password === "string" && password !== "") {
      if (password.length < 8) return err("Password must be at least 8 characters", 400);
      const hash = await bcrypt.hash(password, 12);
      await db.prepare("UPDATE clients SET password_hash=?, updated_at=datetime('now') WHERE id=?").bind(hash, clientId).run();
      // Cancel any outstanding reset links so an old email can't override the new password
      await db.prepare("UPDATE password_reset_tokens SET used=1 WHERE client_id=? AND used=0").bind(clientId).run();
    }

    await updateClient(db, clientId, body);
    return ok({ message: "Updated" });
  } catch { return err("Failed", 500); }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await deleteClient(getDB(), Number(id));
    return ok({ message: "Deleted" });
  } catch { return err("Failed", 500); }
}

import { NextRequest } from "next/server";
import { getDB, ok, err, getClientId } from "@/lib/api-helpers";
import { getClientProjects } from "@/lib/db-dashboard";
import { hideInternalNotes } from "@/lib/client-safe";


export async function GET(request: NextRequest) {
  try {
    const projects = await getClientProjects(getDB(), getClientId(request));
    return ok(projects.map(hideInternalNotes));
  } catch { return err("Failed", 500); }
}

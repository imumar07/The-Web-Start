import { NextRequest } from "next/server";
import { getDB, ok, err, getClientId } from "@/lib/api-helpers";
import { getClientReferrals } from "@/lib/db-referrals";

export async function GET(request: NextRequest) {
  try {
    const referrals = await getClientReferrals(getDB(), getClientId(request));
    // Internal admin notes are not exposed to clients
    const data = referrals.map(r => ({ ...r, notes: undefined }));
    const sum = (s: string) => referrals.filter(r => r.status === s).reduce((t, r) => t + r.commission_amount, 0);
    return ok({
      referrals: data,
      totals: { pending: sum("pending"), paid: sum("paid"), count: referrals.length },
    });
  } catch { return err("Failed", 500); }
}

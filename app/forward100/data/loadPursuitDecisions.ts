import "server-only";
import { createClient } from "../../../lib/supabase/server";

export type PursuitDecision = {
  id: string;
  opportunityId: string;
  previousStatus: string;
  decision: string;
  reason: string;
  notes: string;
  awardedValue: number | null;
  successfulCompetitor: string;
  decidedBy: string;
  decidedByName: string;
  decidedAt: string;
};

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function numberOrNull(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && !value.trim()) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export async function loadPursuitDecisions(
  opportunityId?: string
): Promise<{ decisions: PursuitDecision[]; canDecide: boolean }> {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Unauthorized access.");

  const { data: organization, error: orgError } = await supabase
    .from("organizations")
    .select("id")
    .eq("slug", "huff-construction")
    .single();

  if (orgError || !organization) throw new Error("Organization access denied.");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("user_id", user.id)
    .eq("organization_id", organization.id)
    .single();

  if (profileError || !profile) throw new Error("Organization access denied.");

  let query = supabase
    .from("pursuit_decisions")
    .select("id, opportunity_id, previous_status, decision, reason, notes, awarded_value, successful_competitor, decided_by, decided_by_name, decided_at")
    .eq("organization_id", organization.id)
    .order("decided_at", { ascending: false });

  if (opportunityId) query = query.eq("opportunity_id", opportunityId);

  const { data, error } = await query;

  if (error) {
    console.error("Forward100 pursuit history query:", error.message);
    throw new Error("Unable to load pursuit decision history.");
  }

  const decisions = (data ?? []).map((row) => ({
    id: text(row.id),
    opportunityId: text(row.opportunity_id),
    previousStatus: text(row.previous_status),
    decision: text(row.decision),
    reason: text(row.reason),
    notes: text(row.notes),
    awardedValue: numberOrNull(row.awarded_value),
    successfulCompetitor: text(row.successful_competitor),
    decidedBy: text(row.decided_by),
    decidedByName: text(row.decided_by_name) || "Executive",
    decidedAt: text(row.decided_at),
  }));

  return {
    decisions,
    canDecide: profile.role === "admin" || profile.role === "executive",
  };
}

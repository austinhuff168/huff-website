import "server-only";
import { attachMapLocations, type MapLocation } from "./mapLocations";
import { createClient } from "../../../lib/supabase/server";
import type {
  Opportunity,
  ProjectSource,
  FinancialEstimate,
  ProjectContact,
  FollowUp,
} from "../types/opportunity";

type Row = Record<string, unknown>;
type LiveOpportunity = Opportunity & { recordCode: string; mapLocation?: MapLocation | null };

function object(value: unknown): Row {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Row)
    : {};
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function nullableText(value: unknown): string | null {
  return text(value) || null;
}

function numberOrNull(value: unknown): number | null {
  if (typeof value !== "number" && typeof value !== "string") return null;
  if (typeof value === "string" && value.trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function strings(value: unknown): string[] {
  return Array.isArray(value) ? value.filter(
    (item): item is string => typeof item === "string"
  ) : [];
}

function choice<T extends string>(
  value: unknown,
  options: readonly T[],
  fallback: T
): T {
  return options.find((item) => item === value) ?? fallback;
}

const offices = ["Aberdeen", "Sioux Falls", "Norfolk", "Strategic Markets"] as const;
const markets = ["Commercial", "Healthcare", "Education", "Industrial", "Municipal", "Residential", "Financial", "Religious", "Hospitality", "Retail", "Other"] as const;
const deliveries = ["Design-Build", "CMAR", "Negotiated", "Hard Bid", "Design Only", "Undetermined"] as const;
const stages = ["Early Signal", "Planning", "Feasibility", "Design", "Procurement", "Bidding", "Negotiation", "Construction", "Completed"] as const;
const statuses = ["Active", "Pursuing", "Awarded", "Disregarded", "Unsuccessful", "On Hold"] as const;
const divisions = ["Construction", "Design", "Development", "Concrete", "Steel"] as const;
const discoveryMethods = ["AI", "Manual", "Import"] as const;
const verificationStatuses = ["Unreviewed", "Needs Verification", "Verified"] as const;

function mapSources(rows: Row[]): ProjectSource[] {
  return rows.flatMap((row) => {
    const url = text(row.url);
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return [];
    } catch {
      return [];
    }

    return [{
      id: text(row.id),
      title: text(row.title),
      url,
      publisher: text(row.publisher),
      publishedDate: nullableText(row.published_date),
      discoveredDate: text(row.discovered_date),
      lastChecked: nullableText(row.last_checked),
      summary: text(row.summary),
    }];
  });
}

function mapContacts(value: unknown): ProjectContact[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const row = object(item);
    return {
      id: text(row.id) || String(index),
      name: text(row.name),
      organization: text(row.organization),
      role: text(row.role),
      email: text(row.email),
      phone: text(row.phone),
      notes: text(row.notes),
    };
  });
}

function mapFollowUps(value: unknown): FollowUp[] {
  if (!Array.isArray(value)) return [];
  return value.map((item, index) => {
    const row = object(item);
    return {
      id: text(row.id) || String(index),
      description: text(row.description),
      assignedTo: text(row.assignedTo ?? row.assigned_to),
      dueDate: text(row.dueDate ?? row.due_date),
      completed: row.completed === true,
    };
  });
}

function mapFinancialEstimate(row: Row): FinancialEstimate | null {
  if (numberOrNull(row.estimated_value) === null) return null;
  const metadata = object(row.financial_estimate);
  const overrides = object(row.manual_overrides);
  const manual = Object.prototype.hasOwnProperty.call(overrides, "estimated_value");
  const kind = manual ? "manual" : metadata.kind === "ai-estimate" ? "ai-estimate"
    : metadata.kind === "reported" ? "reported" : "unclassified";
  let sourceUrl: string | null = null;
  if (kind === "reported") {
    try {
      const url = new URL(text(metadata.source_url));
      if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) sourceUrl = url.href;
    } catch { /* No valid cited URL available. */ }
  }
  return {
    kind: kind === "reported" && !sourceUrl ? "unclassified" : kind,
    low: kind === "ai-estimate" ? numberOrNull(metadata.low) : null,
    high: kind === "ai-estimate" ? numberOrNull(metadata.high) : null,
    rationale: kind === "ai-estimate" || kind === "reported" ? text(metadata.rationale) : "",
    sourceUrl,
  };
}

function mapOpportunity(row: Row, sources: ProjectSource[]): LiveOpportunity {
  const priority = object(row.priority_assessment);
  const year = numberOrNull(row.year);
  if (year === null) throw new Error("Opportunity is missing its assigned year.");

  return {
    id: text(row.id),
    recordCode: text(row.record_code),
    slug: text(row.slug),
    name: text(row.name),
    description: text(row.description),

    year,
    anticipatedAwardYear: numberOrNull(row.anticipated_award_year),
    anticipatedConstructionYear: numberOrNull(row.anticipated_construction_year),

    city: text(row.city),
    state: text(row.state),
    address: text(row.address),
    latitude: numberOrNull(row.latitude),
    longitude: numberOrNull(row.longitude),
    office: choice(row.office, offices, "Strategic Markets"),

    market: choice(row.market, markets, "Other"),
    divisions: divisions.filter((division) => strings(row.divisions).includes(division)),
    deliveryMethod: choice(row.delivery_method, deliveries, "Undetermined"),
    stage: choice(row.stage, stages, "Early Signal"),
    status: choice(row.status, statuses, "On Hold"),

    estimatedValue: numberOrNull(row.estimated_value),
    financialEstimate: mapFinancialEstimate(row),
    awardedValue: numberOrNull(row.awarded_value),
    estimatedDesignFee: numberOrNull(row.estimated_design_fee),
    squareFootage: numberOrNull(row.square_footage),
    winProbability: numberOrNull(row.win_probability),

    priorityAssessment: {
      strategicFit: numberOrNull(priority.strategicFit ?? priority.strategic_fit) ?? 0,
      probability: numberOrNull(priority.probability) ?? 0,
      preferredDelivery: numberOrNull(priority.preferredDelivery ?? priority.preferred_delivery) ?? 0,
      earlyInfluence: numberOrNull(priority.earlyInfluence ?? priority.early_influence) ?? 0,
      siouxFallsFocus: numberOrNull(priority.siouxFallsFocus ?? priority.sioux_falls_focus) ?? 0,
    },
    strategicRationale: text(row.strategic_rationale),
    recommendedAction: text(row.recommended_action),
    risks: strings(row.risks),
    competitors: strings(row.competitors),

    client: text(row.client),
    architect: text(row.architect),
    developer: text(row.developer),
    assignedTo: text(row.assigned_to),
    contacts: mapContacts(row.contacts),

    anticipatedBidDate: nullableText(row.anticipated_bid_date),
    anticipatedStartDate: nullableText(row.anticipated_start_date),
    awardDate: nullableText(row.award_date),
    nextFollowUp: nullableText(row.next_follow_up),

    discoveredBy: choice(row.discovered_by, discoveryMethods, "Manual"),
    verificationStatus: choice(row.verification_status, verificationStatuses, "Unreviewed"),
    aiConfidence: numberOrNull(row.ai_confidence),
    aiSummary: text(row.ai_summary),
    lastResearched: nullableText(row.last_researched),
    lastVerified: nullableText(row.last_verified),
    sources,

    outcomeDate: nullableText(row.outcome_date),
    outcomeReason: text(row.outcome_reason),
    successfulCompetitor: text(row.successful_competitor),

    notes: text(row.notes),
    followUps: mapFollowUps(row.follow_ups),
    // Change history is connected in the next stage.
    changes: [],
    createdAt: text(row.created_at),
    updatedAt: text(row.updated_at),
  };
}

export async function loadOpportunities(): Promise<LiveOpportunity[]> {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error("Unauthorized access.");

  const { data: organization, error: orgError } = await supabase
    .from("organizations")
    .select("id")
    .eq("slug", "huff-construction")
    .single();

  if (orgError || !organization) throw new Error("Organization access denied.");

  const { data, error } = await supabase
    .from("opportunities")
    .select("*")
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Forward100 opportunity query:", error.message);
    throw new Error("Unable to load opportunities.");
  }

  if (!data?.length) return [];

  const { data: sources, error: sourceError } = await supabase
    .from("research_sources")
    .select("*")
    .eq("organization_id", organization.id);

  if (sourceError) {
    console.error("Forward100 source query:", sourceError.message);
    throw new Error("Unable to load research sources.");
  }

  const grouped = new Map<string, Row[]>();
  for (const source of sources ?? []) {
    const opportunityId = text(source.opportunity_id);
    const existing = grouped.get(opportunityId) ?? [];
    existing.push(source);
    grouped.set(opportunityId, existing);
  }

  return attachMapLocations(data.map((row) =>
    mapOpportunity(row, mapSources(grouped.get(text(row.id)) ?? []))
  ));
}

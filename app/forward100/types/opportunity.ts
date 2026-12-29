
export type Office =
  | "Aberdeen"
  | "Sioux Falls"
  | "Norfolk"
  | "Strategic Markets";

export type Market =
  | "Commercial"
  | "Healthcare"
  | "Education"
  | "Industrial"
  | "Municipal"
  | "Residential"
  | "Financial"
  | "Religious"
  | "Hospitality"
  | "Retail"
  | "Other";

export type DeliveryMethod =
  | "Design-Build"
  | "CMAR"
  | "Negotiated"
  | "Hard Bid"
  | "Design Only"
  | "Undetermined";

export type PursuitStatus =
  | "Active"
  | "Awarded"
  | "Disregarded"
  | "Unsuccessful"
  | "On Hold";

export type ProjectStage =
  | "Early Signal"
  | "Planning"
  | "Feasibility"
  | "Design"
  | "Procurement"
  | "Bidding"
  | "Negotiation"
  | "Construction"
  | "Completed";

export type VerificationStatus =
  | "Unreviewed"
  | "Needs Verification"
  | "Verified";

export type Division =
  | "Construction"
  | "Design"
  | "Development"
  | "Concrete"
  | "Steel";

export interface ProjectSource {
  id: string;
  title: string;
  url: string;
  publisher: string;
  publishedDate: string | null;
  discoveredDate: string;
  lastChecked: string | null;
  summary: string;
}

export interface ProjectContact {
  id: string;
  name: string;
  organization: string;
  role: string;
  email: string;
  phone: string;
  notes: string;
}

export interface PriorityAssessment {
  strategicFit: number;
  probability: number;
  preferredDelivery: number;
  earlyInfluence: number;
  siouxFallsFocus: number;
}

export interface ProjectChange {
  id: string;
  date: string;
  field: string;
  previousValue: string;
  newValue: string;
  changedBy: string;
  sourceId: string | null;
  reviewRequired: boolean;
}

export interface FollowUp {
  id: string;
  description: string;
  assignedTo: string;
  dueDate: string;
  completed: boolean;
}

export interface Opportunity {
  id: string;
  slug: string;
  name: string;
  description: string;

  // Annual organization
  year: number;
  anticipatedAwardYear: number | null;
  anticipatedConstructionYear: number | null;

  // Geography
  city: string;
  state: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  office: Office;

  // Classification
  market: Market;
  divisions: Division[];
  deliveryMethod: DeliveryMethod;
  stage: ProjectStage;
  status: PursuitStatus;

  // Financial information
  estimatedValue: number | null;
  awardedValue: number | null;
  estimatedDesignFee: number | null;
  squareFootage: number | null;
  winProbability: number | null;

  // Strategic assessment
  priorityAssessment: PriorityAssessment;
  strategicRationale: string;
  recommendedAction: string;
  risks: string[];
  competitors: string[];

  // Relationships
  client: string;
  architect: string;
  developer: string;
  assignedTo: string;
  contacts: ProjectContact[];

  // Schedule
  anticipatedBidDate: string | null;
  anticipatedStartDate: string | null;
  awardDate: string | null;
  nextFollowUp: string | null;

  // AI intelligence
  discoveredBy: "AI" | "Manual" | "Import";
  verificationStatus: VerificationStatus;
  aiConfidence: number | null;
  aiSummary: string;
  lastResearched: string | null;
  lastVerified: string | null;
  sources: ProjectSource[];

  // Pursuit outcome
  outcomeDate: string | null;
  outcomeReason: string;
  successfulCompetitor: string;

  // Internal management
  notes: string;
  followUps: FollowUp[];
  changes: ProjectChange[];
  createdAt: string;
  updatedAt: string;
}

export function getPriorityScore(
  opportunity: Opportunity
): number {
  const assessment = opportunity.priorityAssessment;

  return Math.round(
    Math.min(100, Math.max(0, assessment.strategicFit)) * 0.45 +
    Math.min(100, Math.max(0, assessment.probability)) * 0.25 +
    Math.min(100, Math.max(0, assessment.preferredDelivery)) * 0.15 +
    Math.min(100, Math.max(0, assessment.earlyInfluence)) * 0.08 +
    Math.min(100, Math.max(0, assessment.siouxFallsFocus)) * 0.07
  );
}

export function getPriorityLevel(score: number) {
  if (score >= 75) return "High";
  if (score >= 50) return "Medium";
  return "Low";
}

export function getWeightedValue(
  opportunity: Opportunity
): number | null {
  if (
    opportunity.estimatedValue === null ||
    opportunity.winProbability === null
  ) {
    return null;
  }

  return (
    opportunity.estimatedValue *
    (opportunity.winProbability / 100)
  );
}

export function formatCurrency(
  value: number | null
): string {
  if (value === null) return "TBD";

  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  }

  if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}K`;
  }

  return `$${value.toLocaleString("en-US")}`;
}

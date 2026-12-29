
import type { Opportunity } from "../types/opportunity";

const defaults: Opportunity = {
  id: "",
  slug: "",
  name: "",
  description: "",

  year: 2027,
  anticipatedAwardYear: null,
  anticipatedConstructionYear: null,

  city: "",
  state: "",
  address: "",
  latitude: null,
  longitude: null,
  office: "Strategic Markets",

  market: "Other",
  divisions: ["Construction"],
  deliveryMethod: "Undetermined",
  stage: "Early Signal",
  status: "Active",

  estimatedValue: null,
  awardedValue: null,
  estimatedDesignFee: null,
  squareFootage: null,
  winProbability: null,

  priorityAssessment: {
    strategicFit: 0,
    probability: 0,
    preferredDelivery: 0,
    earlyInfluence: 0,
    siouxFallsFocus: 0,
  },

  strategicRationale: "",
  recommendedAction: "",
  risks: [],
  competitors: [],

  client: "",
  architect: "",
  developer: "",
  assignedTo: "Unassigned",
  contacts: [],

  anticipatedBidDate: null,
  anticipatedStartDate: null,
  awardDate: null,
  nextFollowUp: null,

  discoveredBy: "Import",
  verificationStatus: "Unreviewed",
  aiConfidence: null,
  aiSummary: "",
  lastResearched: null,
  lastVerified: null,
  sources: [],

  outcomeDate: null,
  outcomeReason: "",
  successfulCompetitor: "",

  notes: "",
  followUps: [],
  changes: [],

  createdAt: "2027-01-01",
  updatedAt: "2027-01-01",
};

export const opportunities: Opportunity[] = [
  {
    ...defaults,
    id: "F100-2027-001",
    slug: "weller-building-renovation",
    name: "Weller Building Renovation",
    description:
      "Potential institutional renovation opportunity.",
    city: "Norfolk",
    state: "NE",
    latitude: 42.0327,
    longitude: -97.4138,
    office: "Norfolk",
    market: "Education",
    estimatedValue: 17900000,
    client: "Northeast Community College",
    stage: "Planning",
    priorityAssessment: {
      strategicFit: 80,
      probability: 40,
      preferredDelivery: 60,
      earlyInfluence: 60,
      siouxFallsFocus: 0,
    },
    recommendedAction:
      "Confirm project schedule and procurement method.",
  },

  {
    ...defaults,
    id: "F100-2027-002",
    slug: "armour-school-cmar",
    name: "Armour School CMAR",
    description:
      "Potential school construction opportunity.",
    city: "Armour",
    state: "SD",
    latitude: 43.3186,
    longitude: -98.3467,
    office: "Sioux Falls",
    market: "Education",
    deliveryMethod: "CMAR",
    stage: "Procurement",
    priorityAssessment: {
      strategicFit: 75,
      probability: 40,
      preferredDelivery: 80,
      earlyInfluence: 40,
      siouxFallsFocus: 50,
    },
    recommendedAction:
      "Review procurement requirements.",
  },

  {
    ...defaults,
    id: "F100-2027-003",
    slug: "dow-rummel-village",
    name: "Dow Rummel Village",
    description:
      "Potential senior living development opportunity.",
    city: "Sioux Falls",
    state: "SD",
    latitude: 43.55,
    longitude: -96.73,
    office: "Sioux Falls",
    market: "Healthcare",
    stage: "Planning",
    divisions: ["Construction", "Design"],
    priorityAssessment: {
      strategicFit: 75,
      probability: 30,
      preferredDelivery: 40,
      earlyInfluence: 75,
      siouxFallsFocus: 100,
    },
    recommendedAction:
      "Identify ownership contacts and project timing.",
  },

  {
    ...defaults,
    id: "F100-2027-004",
    slug: "foss-fields",
    name: "Foss Fields",
    description:
      "Potential commercial development opportunities.",
    city: "Sioux Falls",
    state: "SD",
    latitude: 43.56,
    longitude: -96.65,
    office: "Sioux Falls",
    market: "Commercial",
    stage: "Early Signal",
    divisions: [
      "Construction",
      "Design",
      "Development",
    ],
    priorityAssessment: {
      strategicFit: 70,
      probability: 30,
      preferredDelivery: 50,
      earlyInfluence: 90,
      siouxFallsFocus: 100,
    },
    recommendedAction:
      "Research ownership and available development sites.",
  },

  {
    ...defaults,
    id: "F100-2027-005",
    slug: "clark-elementary-addition",
    name: "Clark Elementary Addition",
    description:
      "Potential educational facility expansion.",
    city: "Clark",
    state: "SD",
    latitude: 44.8777,
    longitude: -97.7331,
    office: "Aberdeen",
    market: "Education",
    estimatedValue: 10000000,
    stage: "Planning",
    priorityAssessment: {
      strategicFit: 60,
      probability: 30,
      preferredDelivery: 50,
      earlyInfluence: 40,
      siouxFallsFocus: 0,
    },
    recommendedAction:
      "Confirm project funding and procurement timeline.",
  },
];


export type IntelligenceCategory =
  | "New Opportunity"
  | "Project Update"
  | "Market Signal";

export type IntelligenceItem = {
  id: string;
  title: string;
  category: IntelligenceCategory;
  office: string;
  location: string;
  summary: string;
  details: string;
  recommendedAction: string;
  estimatedValue: number | null;
  opportunitySlug?: string;
  sources: {
    title: string;
    url: string;
    date: string;
  }[];
};

export type IntelligenceBriefing = {
  id: string;
  date: string;
  headline: string;
  summary: string;
  items: IntelligenceItem[];
};

export const intelligenceConfig = {
  liveResearch: false,
  researchFrequency: "Daily",
  researchTime: "4:00 AM CT",
};

export const intelligenceBriefings: IntelligenceBriefing[] = [
  {
    id: "briefing-2027-01-04",
    date: "2027-01-04",
    headline: "Regional Market Update",
    summary:
      "Two potential construction opportunities have been identified across our regional markets. One existing project requires further schedule verification, while additional development activity is being monitored in the Sioux Falls market.",

    items: [
      {
        id: "intel-001",
        title: "Potential Commercial Development",
        category: "New Opportunity",
        office: "Sioux Falls",
        location: "Sioux Falls, SD",
        summary:
          "Preliminary development activity indicates a potential commercial construction opportunity.",
        details:
          "This illustrative intelligence record demonstrates how early development activity could be identified through planning commission agendas, rezoning applications and regional development announcements. Ownership, project scope and construction timing would require verification.",
        recommendedAction:
          "Identify ownership and establish early contact before formal project procurement.",
        estimatedValue: null,
        sources: [],
      },

      {
        id: "intel-002",
        title: "Future Educational Facility Investment",
        category: "New Opportunity",
        office: "Aberdeen",
        location: "Northern South Dakota",
        summary:
          "Preliminary facility planning indicates a potential future educational construction project.",
        details:
          "AI research would monitor school board discussions, capital improvement plans and public funding announcements to identify potential educational construction opportunities before formal procurement.",
        recommendedAction:
          "Monitor facility planning discussions and identify potential decision-makers.",
        estimatedValue: null,
        sources: [],
      },

      {
        id: "intel-003",
        title: "Existing Project Schedule Verification",
        category: "Project Update",
        office: "Norfolk",
        location: "Norfolk, NE",
        summary:
          "An existing opportunity has been flagged for additional procurement schedule research.",
        details:
          "This example demonstrates how AI could monitor an existing opportunity and identify changes to anticipated procurement dates, funding approvals and construction schedules.",
        recommendedAction:
          "Verify the current procurement schedule before updating pursuit plans.",
        estimatedValue: null,
        opportunitySlug: "weller-building-renovation",
        sources: [],
      },

      {
        id: "intel-004",
        title: "Regional Development Activity",
        category: "Market Signal",
        office: "Sioux Falls",
        location: "Southeastern South Dakota",
        summary:
          "Potential private development activity warrants continued regional monitoring.",
        details:
          "Future research would evaluate development announcements, property transactions, economic development activity and commercial building permits to identify emerging market opportunities.",
        recommendedAction:
          "Continue monitoring development activity and potential client relationships.",
        estimatedValue: null,
        sources: [],
      },
    ],
  },

  {
    id: "briefing-2027-01-03",
    date: "2027-01-03",
    headline: "Regional Opportunity Monitoring",
    summary:
      "No significant changes requiring immediate executive attention were identified in this demonstration briefing.",
    items: [],
  },

  {
    id: "briefing-2027-01-02",
    date: "2027-01-02",
    headline: "Market Monitoring Update",
    summary:
      "Regional construction and development activity remains under monitoring. No new demonstration opportunities were added.",
    items: [],
  },

  {
    id: "briefing-2027-01-01",
    date: "2027-01-01",
    headline: "Forward100 Intelligence Initialization",
    summary:
      "Initial research coverage has been established for the Aberdeen, Sioux Falls and Norfolk regional markets in this demonstration dataset.",
    items: [],
  },
];

export function formatBriefingDate(date: string) {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString(
    "en-US",
    {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }
  );
}

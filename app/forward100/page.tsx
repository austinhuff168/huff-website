import Link from "next/link";
import OpportunityMap from "./components/OpportunityMap";
import { loadOpportunities } from "./data/loadOpportunities";
import {
  formatCurrency,
  formatEstimatedValue,
  getPriorityScore,
  getWeightedValue,
} from "./types/opportunity";
import type { Opportunity } from "./types/opportunity";

export const dynamic = "force-dynamic";

const reportYear = 2027;

const offices = [
  { name: "Sioux Falls", region: "South Dakota" },
  { name: "Aberdeen", region: "South Dakota" },
  { name: "Norfolk", region: "Nebraska" },
  { name: "Strategic Markets", region: "Regional Expansion" },
];

const outcomes = [
  { name: "Pursuing", color: "bg-[#792b40]" },
  { name: "Awarded", color: "bg-emerald-600" },
  { name: "Unsuccessful", color: "bg-red-500" },
  { name: "Disregarded", color: "bg-neutral-400" },
  { name: "On Hold", color: "bg-amber-500" },
];

function sumKnown(
  projects: Opportunity[],
  getValue: (project: Opportunity) => number | null
): number {
  if (projects.length === 0) return 0;

  const values = projects
    .map(getValue)
    .filter((value): value is number => value !== null && Number.isFinite(value));

  return values.reduce((total, value) => total + value, 0);
}

function currentCentralDate() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const getPart = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
}

export default async function Forward100Overview() {
  const opportunities = await loadOpportunities();

  const annualOpportunities = opportunities.filter(
    (project) => project.year === reportYear
  );

  const active = annualOpportunities.filter(
    (project) => project.status === "Active" || project.status === "Pursuing"
  );

  const openValue = sumKnown(active, (project) => project.estimatedValue);
  const weightedValue = sumKnown(active, getWeightedValue);

  const knownValueCount = active.filter(
    (project) => project.estimatedValue !== null
  ).length;
  const weightedCount = active.filter(
    (project) => getWeightedValue(project) !== null
  ).length;

  const priorityProjects = active
    .filter((project) => getPriorityScore(project) >= 75)
    .sort((a, b) => getPriorityScore(b) - getPriorityScore(a));

  const today = currentCentralDate();
  const isDue = (date: string | null | undefined) =>
    Boolean(date && /^\d{4}-\d{2}-\d{2}/.test(date) && date.slice(0, 10) <= today);

  const followUpsDue = active.filter(
    (project) =>
      isDue(project.nextFollowUp) ||
      project.followUps.some((item) => !item.completed && isDue(item.dueDate))
  ).length;

  const needsReview = active.filter(
    (project) => project.verificationStatus !== "Verified"
  ).length;

  const metrics = [
    {
      label: "Open Pipeline",
      value: formatCurrency(openValue),
      description: `${knownValueCount} of ${active.length} with values · ${active.filter((p) => p.financialEstimate?.kind === "ai-estimate").length} AI estimates`,
    },
    {
      label: "Weighted Pipeline",
      value: formatCurrency(weightedValue),
      description: `${weightedCount} of ${active.length} assessed`,
    },
    {
      label: "Priority Pursuits",
      value: String(priorityProjects.length),
      description: "Open opportunities scoring 75 or above",
    },
    {
      label: "Follow-ups Due",
      value: String(followUpsDue),
      description: "Open opportunities with actions due today or earlier",
    },
  ];

  const reviewItems = [
    {
      name: "Review opportunities",
      description: "Open opportunities not yet verified",
      count: needsReview,
    },
    {
      name: "Upcoming follow-ups",
      description: "Opportunities with actions due today or earlier",
      count: followUpsDue,
    },
    {
      name: "Prioritize pursuits",
      description: "Strategic fit and early influence",
      count: priorityProjects.length,
    },
  ];

  return (
    <div className="space-y-8">
      {/* PAGE HEADING */}
      <section className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#792b40]">
            {reportYear} / Strategic Growth
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
            Strategic Overview
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-neutral-500">
            Capture early opportunities. Strengthen relationships.
            Pursue the right work. Build toward our next milestone.
          </p>
        </div>

        <span className="rounded-md border border-neutral-200 bg-white px-4 py-2 text-xs text-neutral-500">
          Development Preview
        </span>
      </section>

      {/* REVENUE OBJECTIVE */}
      <section className="overflow-hidden rounded-xl bg-[#191919] p-7 text-white md:p-9">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-neutral-400">
              Our Next Milestone
            </p>

            <h2 className="mt-3 text-5xl font-semibold tracking-tight md:text-7xl">
              $100<span className="text-[#c47b90]">M</span>
            </h2>

            <p className="mt-3 text-sm text-neutral-400">
              Annual Revenue Objective
            </p>
          </div>

          <div>
            <div className="mb-3 flex justify-between text-xs text-neutral-400">
              <span>Revenue Progress</span>
              <span>Not connected</span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-white/10" />

            <div className="mt-6 grid grid-cols-2 gap-5">
              <div>
                <p className="text-xs text-neutral-500">Current Revenue</p>
                <p className="mt-2 text-2xl font-medium">—</p>
              </div>

              <div>
                <p className="text-xs text-neutral-500">Remaining to Goal</p>
                <p className="mt-2 text-2xl font-medium">—</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PIPELINE METRICS */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-neutral-200 bg-white p-6"
          >
            <p className="text-xs font-medium text-neutral-500">
              {metric.label}
            </p>

            <p className="mt-4 text-3xl font-semibold tracking-tight">
              {metric.value}
            </p>

            <p className="mt-3 text-xs leading-relaxed text-neutral-400">
              {metric.description}
            </p>
          </div>
        ))}
      </section>

      {/* MARKET COVERAGE AND REVIEW */}
      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-100 p-6">
            <h2 className="text-lg font-semibold">Market Coverage</h2>
            <p className="mt-1 text-xs text-neutral-500">
              Open pipeline by regional office
            </p>
          </div>

          <div className="space-y-7 p-6">
            {offices.map((office) => {
              const projects = active.filter(
                (project) => project.office === office.name
              );
              const value = sumKnown(projects, (project) => project.estimatedValue);
              const weighted = sumKnown(projects, getWeightedValue);
              const knownCount = projects.filter(
                (project) => project.estimatedValue !== null
              ).length;
              const percentage =
                openValue !== null && openValue > 0 && value !== null
                  ? Math.max(0, Math.min(100, (value / openValue) * 100))
                  : 0;

              return (
                <div key={office.name}>
                  <div className="flex justify-between">
                    <div>
                      <p className="text-sm font-semibold">{office.name}</p>
                      <p className="mt-1 text-xs text-neutral-400">
                        {office.region}
                      </p>
                    </div>

                    <p className="text-sm font-semibold">
                      {formatCurrency(value)}
                    </p>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className="h-full rounded-full bg-[#792b40]"
                      style={{ width: `${percentage.toFixed(2)}%` }}
                    />
                  </div>

                  <p className="mt-2 text-xs text-neutral-400">
                    {projects.length} opportunities · {formatCurrency(weighted)} weighted
                    {knownCount < projects.length
                      ? ` · ${projects.length - knownCount} estimates pending`
                      : ""}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-100 p-6">
            <h2 className="text-lg font-semibold">Leadership Review</h2>
            <p className="mt-1 text-xs text-neutral-500">
              Keep the pipeline moving
            </p>
          </div>

          <div className="divide-y divide-neutral-100 px-6">
            {reviewItems.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-4 py-6"
              >
                <div>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="mt-2 text-xs text-neutral-400">
                    {item.description}
                  </p>
                </div>

                <span className="text-2xl font-semibold text-[#792b40]">
                  {item.count}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-neutral-100 p-6">
            <p className="text-xs text-neutral-400">Last leadership review</p>
            <p className="mt-2 text-sm font-medium">Not connected</p>
          </div>
        </div>
      </section>

      {/* REGIONAL OPPORTUNITY MAP */}
      <OpportunityMap opportunities={active} />

      {/* PURSUIT PERFORMANCE */}
      <section className="rounded-xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-100 p-6">
          <h2 className="text-lg font-semibold">Pursuit Performance</h2>
          <p className="mt-1 text-xs text-neutral-500">
            {reportYear} opportunity outcomes
          </p>
        </div>

        <div className="grid gap-5 p-6 sm:grid-cols-2 xl:grid-cols-5">
          {outcomes.map((outcome) => (
            <div
              key={outcome.name}
              className="rounded-lg border border-neutral-100 p-5"
            >
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${outcome.color}`} />
                <p className="text-xs text-neutral-500">{outcome.name}</p>
              </div>

              <p className="mt-4 text-3xl font-semibold">
                {annualOpportunities.filter(
                  (project) => project.status === outcome.name
                ).length}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* PRIORITY OPPORTUNITIES */}
      <section className="rounded-xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-100 p-6">
          <h2 className="text-lg font-semibold">Priority Opportunities</h2>

          <p className="mt-1 text-xs text-neutral-500">
            Ranked by strategic fit, probability, delivery,
            early influence and geography.
          </p>
        </div>

        {priorityProjects.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-3xl text-neutral-300">◎</p>
            <p className="mt-4 text-sm font-medium">
              {active.length === 0
                ? "No open opportunities recorded"
                : "No high-priority opportunities"}
            </p>
            <p className="mt-2 text-xs text-neutral-400">
              {active.length === 0
                ? `Open ${reportYear} opportunities will appear when added to the database.`
                : "Projects scoring 75 or above will appear here."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-100 px-6">
            {priorityProjects.slice(0, 5).map((project) => (
              <Link
                key={project.id}
                href={`/forward100/opportunities/${encodeURIComponent(project.slug)}`}
                className="flex flex-wrap items-center justify-between gap-4 py-5 transition-colors hover:text-[#792b40]"
              >
                <div>
                  <p className="text-sm font-semibold">{project.name}</p>
                  <p className="mt-1 text-xs text-neutral-400">
                    {project.city}, {project.state} · {project.office} · {project.market}
                  </p>
                </div>
                <div className="flex items-center gap-5">
                  <p className="text-sm font-semibold">
                    {formatEstimatedValue(project)}
                  </p>
                  <span className="rounded-md bg-orange-50 px-2.5 py-1.5 text-[10px] font-semibold text-orange-700">
                    High · {getPriorityScore(project)}
                  </span>
                  <span aria-hidden="true">→</span>
                </div>
              </Link>
            ))}
          </div>
        )}

        {priorityProjects.length > 0 && (
          <div className="border-t border-neutral-100 p-6">
            <Link
              href="/forward100/opportunities"
              className="text-xs font-semibold text-[#792b40] hover:underline"
            >
              View all opportunities →
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

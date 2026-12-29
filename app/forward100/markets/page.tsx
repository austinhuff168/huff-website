
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { opportunities } from "../data/opportunities";
import OpportunityMap from "../components/OpportunityMap";

import {
  formatCurrency,
  getPriorityScore,
  getWeightedValue,
} from "../types/opportunity";

import type { Opportunity } from "../types/opportunity";

const offices = [
  {
    name: "Aberdeen",
    state: "South Dakota",
    subtitle: "Corporate Headquarters",
    territory: "Northern South Dakota & Regional Markets",
    strategy:
      "Maintain established client relationships, strengthen regional market presence and identify opportunities for repeat business.",
    focus: [
      "Established client relationships",
      "Institutional and commercial construction",
      "Regional design-build opportunities",
      "Repeat business",
    ],
  },
  {
    name: "Sioux Falls",
    state: "South Dakota",
    subtitle: "Regional Growth Market",
    territory: "Southeastern South Dakota & Surrounding Markets",
    strategy:
      "Expand market share through business development, early project involvement, architectural services and development relationships.",
    focus: [
      "New client acquisition",
      "Design-build opportunities",
      "Private development relationships",
      "Early project involvement",
    ],
  },
  {
    name: "Norfolk",
    state: "Nebraska",
    subtitle: "Nebraska Regional Office",
    territory: "Northeastern Nebraska & Surrounding Markets",
    strategy:
      "Strengthen the Nebraska regional presence, expand client relationships and identify institutional and commercial opportunities.",
    focus: [
      "Nebraska market expansion",
      "Institutional opportunities",
      "Commercial construction",
      "Regional client development",
    ],
  },
];

const marketSectors = [
  "Commercial",
  "Healthcare",
  "Education",
  "Industrial",
  "Municipal",
  "Residential",
  "Financial",
  "Religious",
  "Hospitality",
  "Retail",
  "Other",
];

const divisions = [
  "Construction",
  "Design",
  "Development",
  "Concrete",
  "Steel",
];

function getStatistics(projects: Opportunity[]) {
  const knownValues = projects.filter(
    (project) => project.estimatedValue !== null
  );

  const weightedProjects = projects.filter(
    (project) => getWeightedValue(project) !== null
  );

  return {
    count: projects.length,

    value: knownValues.reduce(
      (total, project) =>
        total + (project.estimatedValue ?? 0),
      0
    ),

    knownValueCount: knownValues.length,

    weightedValue: weightedProjects.reduce(
      (total, project) =>
        total + (getWeightedValue(project) ?? 0),
      0
    ),

    weightedCount: weightedProjects.length,

    highPriority: projects.filter(
      (project) => getPriorityScore(project) >= 75
    ).length,
  };
}

function Metric({
  label,
  value,
  subtitle,
}: {
  label: string;
  value: string | number;
  subtitle: string;
}) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5">

      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
        {label}
      </p>

      <p className="mt-4 text-3xl font-semibold tracking-tight">
        {value}
      </p>

      <p className="mt-3 text-xs text-neutral-400">
        {subtitle}
      </p>

    </div>
  );
}

export default function MarketsPage() {

  const [year, setYear] = useState("2027");
  const [selectedOffice, setSelectedOffice] =
    useState("All");

  const years = [
    "All",
    ...Array.from(
      new Set([
        "2027",
        ...opportunities.map((p) => String(p.year)),
      ])
    ).sort(),
  ];

  // ACTIVE REGIONAL PIPELINE

  const activeProjects = useMemo(() => {

    return opportunities.filter(
      (project) =>
        project.status === "Active" &&
        (
          year === "All" ||
          String(project.year) === year
        )
    );

  }, [year]);

  // SELECTED OFFICE

  const filtered = useMemo(() => {

    return activeProjects.filter(
      (project) =>
        selectedOffice === "All" ||
        project.office === selectedOffice
    );

  }, [activeProjects, selectedOffice]);

  const totals = getStatistics(filtered);

  // OFFICE STATISTICS

  const officeStats = offices.map((office) => {

    const projects = activeProjects.filter(
      (project) => project.office === office.name
    );

    return {
      ...office,
      projects,
      ...getStatistics(projects),
    };

  });

  const strategicProjects = activeProjects.filter(
    (project) =>
      project.office === "Strategic Markets"
  );

  const strategicStats =
    getStatistics(strategicProjects);

  const regionalStats = [
    ...officeStats,
    {
      name: "Strategic Markets",
      ...strategicStats,
    },
  ];

  const largestOfficeValue = Math.max(
    1,
    ...regionalStats.map((office) => office.value)
  );

  // MARKET STATISTICS

  const marketStats = marketSectors
    .map((market) => {

      const projects = filtered.filter(
        (project) => project.market === market
      );

      return {
        name: market,
        ...getStatistics(projects),
      };

    })
    .sort(
      (a, b) =>
        b.value - a.value ||
        b.count - a.count
    );

  const activeMarkets = marketStats.filter(
    (market) => market.count > 0
  ).length;

  // HUFF BUSINESS OPPORTUNITIES

  const divisionStats = divisions.map((division) => {

    const projects = filtered.filter(
      (project) =>
        project.divisions.some(
          (item) => item === division
        )
    );

    return {
      name: division,
      ...getStatistics(projects),
    };

  });

  return (
    <div className="space-y-8">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-end justify-between gap-5">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#792b40]">
            Forward100 / Regional Strategy
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            Markets & Offices
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-500">
            Evaluate regional opportunities, market
            concentration and strategic growth across
            Huff Construction and affiliated businesses.
          </p>

        </div>

        <div>

          <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            Workspace Year
          </label>

          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="min-w-[140px] rounded-md border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#792b40]"
          >

            {years.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

        </div>

      </div>

      {/* EXECUTIVE METRICS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <Metric
          label="Regional Pipeline"
          value={formatCurrency(
            totals.knownValueCount
              ? totals.value
              : null
          )}
          subtitle={`${totals.knownValueCount} projects with known values`}
        />

        <Metric
          label="Active Opportunities"
          value={totals.count}
          subtitle={
            selectedOffice === "All"
              ? "Across all regional markets"
              : selectedOffice
          }
        />

        <Metric
          label="Active Market Sectors"
          value={activeMarkets}
          subtitle="Sectors with active opportunities"
        />

        <Metric
          label="Regional Offices"
          value={offices.length}
          subtitle="South Dakota and Nebraska"
        />

      </div>

      {/* REGIONAL OFFICE CARDS */}

      <section className="space-y-4">

        <div>

          <h2 className="text-xl font-semibold">
            Regional Offices
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Select an office to explore its opportunities
            and market distribution.
          </p>

        </div>

        <div className="grid gap-5 xl:grid-cols-3">

          {officeStats.map((office) => (

            <button
              key={office.name}
              onClick={() =>
                setSelectedOffice(
                  selectedOffice === office.name
                    ? "All"
                    : office.name
                )
              }
              aria-pressed={
                selectedOffice === office.name
              }
              className={`relative overflow-hidden rounded-xl border-2 bg-[#191919] p-6 text-left text-white transition-all hover:border-[#c47b90] ${
                selectedOffice === office.name
                  ? "border-[#c47b90]"
                  : "border-transparent"
              }`}
            >

              <div
                className="absolute inset-0 opacity-[0.04]"
                style={{
                  backgroundImage:
                    "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
                  backgroundSize: "30px 30px",
                }}
              />

              <div className="relative">

                <div className="flex items-center justify-between gap-3">

                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c47b90]">
                    Regional Office
                  </p>

                  <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] text-neutral-300">
                    {office.state}
                  </span>

                </div>

                <h3 className="mt-6 text-3xl font-semibold tracking-tight">
                  {office.name}
                </h3>

                <p className="mt-2 text-xs text-neutral-400">
                  {office.subtitle}
                </p>

                <div className="mt-7 border-t border-white/10 pt-6">

                  <p className="text-xs text-neutral-400">
                    Active Pipeline
                  </p>

                  <p className="mt-3 text-4xl font-semibold">
                    {formatCurrency(
                      office.knownValueCount
                        ? office.value
                        : null
                    )}
                  </p>

                </div>

                <div className="mt-7 grid grid-cols-2 gap-5">

                  <div>

                    <p className="text-[11px] text-neutral-400">
                      Opportunities
                    </p>

                    <p className="mt-2 text-xl font-semibold">
                      {office.count}
                    </p>

                  </div>

                  <div>

                    <p className="text-[11px] text-neutral-400">
                      High Priority
                    </p>

                    <p className="mt-2 text-xl font-semibold">
                      {office.highPriority}
                    </p>

                  </div>

                </div>

                <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">

                  <span className="text-xs text-neutral-400">
                    {selectedOffice === office.name
                      ? "Office selected"
                      : "Explore regional market"}
                  </span>

                  <span className="text-lg text-[#c47b90]">
                    →
                  </span>

                </div>

              </div>

            </button>

          ))}

        </div>

      </section>

      {/* OFFICE SELECTION */}

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-5">

        <div>

          <p className="text-[10px] uppercase tracking-wider text-neutral-400">
            Currently Viewing
          </p>

          <p className="mt-2 text-lg font-semibold">
            {selectedOffice === "All"
              ? "All Regional Markets"
              : selectedOffice}
          </p>

        </div>

        <div className="flex flex-wrap gap-2">

          {[
            "All",
            ...offices.map((office) => office.name),
            "Strategic Markets",
          ].map((office) => (

            <button
              key={office}
              onClick={() => setSelectedOffice(office)}
              className={`rounded-md px-4 py-2.5 text-xs font-semibold transition-colors ${
                selectedOffice === office
                  ? "bg-[#792b40] text-white"
                  : "border border-neutral-200 text-neutral-500 hover:border-[#792b40]"
              }`}
            >

              {office === "All"
                ? "All Offices"
                : office}

            </button>

          ))}

        </div>

      </section>

      {/* PIPELINE DISTRIBUTION AND MARKET SECTORS */}

      <div className="grid items-start gap-6 xl:grid-cols-2">

        {/* REGIONAL PIPELINE */}

        <section className="rounded-xl border border-neutral-200 bg-white">

          <div className="border-b border-neutral-100 p-6">

            <h2 className="text-lg font-semibold">
              Regional Pipeline Distribution
            </h2>

            <p className="mt-2 text-xs text-neutral-400">
              Estimated opportunity value by regional office.
            </p>

          </div>

          <div className="space-y-7 p-6">

            {regionalStats.map((office) => (

              <div key={office.name}>

                <div className="flex items-center justify-between gap-4">

                  <div>

                    <p className="text-sm font-semibold">
                      {office.name}
                    </p>

                    <p className="mt-1 text-[11px] text-neutral-400">
                      {office.count} opportunities
                    </p>

                  </div>

                  <p className="text-lg font-semibold">
                    {formatCurrency(
                      office.knownValueCount
                        ? office.value
                        : null
                    )}
                  </p>

                </div>

                <div className="mt-4 h-3 overflow-hidden rounded-full bg-neutral-100">

                  <div
                    className="h-full rounded-full bg-[#792b40] transition-all"
                    style={{
                      width: `${
                        office.value /
                        largestOfficeValue *
                        100
                      }%`,
                    }}
                  />

                </div>

              </div>

            ))}

            <p className="border-t border-neutral-100 pt-4 text-[11px] leading-5 text-neutral-400">
              Unknown project values are excluded from
              the financial comparison. This chart
              always displays all regional offices.
            </p>

          </div>

        </section>

        {/* MARKET SECTOR ANALYSIS */}

        <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

          <div className="border-b border-neutral-100 p-6">

            <h2 className="text-lg font-semibold">
              Market Sector Analysis
            </h2>

            <p className="mt-2 text-xs text-neutral-400">
              Opportunity concentration by project type.
            </p>

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-neutral-50">

                <tr>

                  <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-neutral-500">
                    Market
                  </th>

                  <th className="px-5 py-4 text-right text-[10px] uppercase tracking-wider text-neutral-500">
                    Projects
                  </th>

                  <th className="px-5 py-4 text-right text-[10px] uppercase tracking-wider text-neutral-500">
                    Pipeline
                  </th>

                </tr>

              </thead>

              <tbody className="divide-y divide-neutral-100">

                {marketStats.map((market) => (

                  <tr
                    key={market.name}
                    className={
                      market.count === 0
                        ? "text-neutral-400"
                        : "text-neutral-800"
                    }
                  >

                    <td className="px-5 py-3.5 text-xs font-medium">
                      {market.name}
                    </td>

                    <td className="px-5 py-3.5 text-right text-xs">
                      {market.count}
                    </td>

                    <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs font-semibold">
                      {market.count === 0
                        ? "—"
                        : formatCurrency(
                            market.knownValueCount
                              ? market.value
                              : null
                          )}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </section>

      </div>

      {/* AFFILIATED BUSINESS OPPORTUNITIES */}

      <section className="space-y-4">

        <div>

          <h2 className="text-xl font-semibold">
            Affiliated Business Opportunities
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Potential involvement across the Huff businesses.
          </p>

        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

          {divisionStats.map((division) => (

            <div
              key={division.name}
              className="rounded-xl border border-neutral-200 bg-white p-5"
            >

              <div className="mb-5 h-1 w-8 rounded-full bg-[#792b40]" />

              <h3 className="text-sm font-semibold">
                Huff {division.name}
              </h3>

              <p className="mt-5 text-3xl font-semibold">
                {division.count}
              </p>

              <p className="mt-2 text-xs text-neutral-400">
                Applicable opportunities
              </p>

            </div>

          ))}

        </div>

        <p className="text-[11px] text-neutral-400">
          Opportunities may involve multiple businesses.
          Division counts are not additive.
        </p>

      </section>

      {/* REGIONAL MAP */}

      <section className="space-y-4">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#792b40]">
            Geographic Intelligence
          </p>

          <h2 className="mt-2 text-xl font-semibold">
            Regional Market Coverage
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Geographic distribution of active opportunities
            within the selected regional market.
          </p>

        </div>

        <OpportunityMap opportunities={filtered} />

      </section>

      {/* REGIONAL OPPORTUNITIES */}

      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 p-6">

          <div>

            <h2 className="text-lg font-semibold">
              Regional Opportunities
            </h2>

            <p className="mt-2 text-xs text-neutral-400">
              {filtered.length} active opportunities
            </p>

          </div>

          <Link
            href="/forward100/opportunities"
            className="text-xs font-semibold text-[#792b40] hover:underline"
          >
            Full Opportunity Register →
          </Link>

        </div>

        {filtered.length === 0 ? (

          <div className="p-12 text-center text-sm text-neutral-400">
            No active opportunities in this market.
          </div>

        ) : (

          <div className="divide-y divide-neutral-100">

            {[...filtered]
              .sort(
                (a, b) =>
                  getPriorityScore(b) -
                  getPriorityScore(a)
              )
              .map((project) => (

                <Link
                  key={project.id}
                  href={`/forward100/opportunities/${encodeURIComponent(
                    project.slug
                  )}`}
                  className="flex flex-wrap items-center justify-between gap-5 px-6 py-5 transition-colors hover:bg-neutral-50"
                >

                  <div>

                    <h3 className="text-sm font-semibold">
                      {project.name}
                    </h3>

                    <p className="mt-2 text-xs text-neutral-400">
                      {project.city}, {project.state}
                      {" · "}
                      {project.market}
                      {" · "}
                      {project.office}
                    </p>

                  </div>

                  <div className="flex items-center gap-6">

                    <div className="text-right">

                      <p className="text-sm font-semibold">
                        {formatCurrency(
                          project.estimatedValue
                        )}
                      </p>

                      <p className="mt-1 text-[10px] text-neutral-400">
                        Priority: {getPriorityScore(project)}
                      </p>

                    </div>

                    <span className="text-[#792b40]">
                      →
                    </span>

                  </div>

                </Link>

              ))}

          </div>

        )}

      </section>

      {/* REGIONAL STRATEGIES */}

      <section className="space-y-4">

        <div>

          <h2 className="text-xl font-semibold">
            Regional Growth Strategy
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Proposed business development objectives
            for each regional office.
          </p>

        </div>

        <div className="grid gap-5 xl:grid-cols-3">

          {offices
            .filter(
              (office) =>
                selectedOffice === "All" ||
                selectedOffice === office.name
            )
            .map((office) => (

              <div
                key={office.name}
                className="rounded-xl border border-neutral-200 bg-white p-6"
              >

                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#792b40]">
                  {office.subtitle}
                </p>

                <h3 className="mt-4 text-2xl font-semibold">
                  {office.name}
                </h3>

                <p className="mt-2 text-xs leading-5 text-neutral-400">
                  {office.territory}
                </p>

                <p className="mt-5 text-sm leading-7 text-neutral-600">
                  {office.strategy}
                </p>

                <div className="mt-6 border-t border-neutral-100 pt-5">

                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                    Strategic Focus
                  </p>

                  <div className="mt-4 space-y-3">

                    {office.focus.map((item) => (

                      <div
                        key={item}
                        className="flex items-start gap-3"
                      >

                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#792b40]" />

                        <span className="text-xs leading-5 text-neutral-600">
                          {item}
                        </span>

                      </div>

                    ))}

                  </div>

                </div>

              </div>

            ))}

        </div>

        {selectedOffice === "Strategic Markets" && (
          <p className="rounded-lg border border-neutral-200 bg-white p-6 text-sm text-neutral-500">
            A dedicated strategy for additional markets
            has not yet been established.
          </p>
        )}

      </section>

      {/* FUTURE AI MARKET INTELLIGENCE */}

      <section className="rounded-xl bg-[#191f26] p-7 text-white">

        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c47b90]">
          Forward100 Intelligence
        </p>

        <h2 className="mt-4 text-2xl font-semibold">
          Regional Market Intelligence
        </h2>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-neutral-400">
          Future automated research will identify
          emerging developments, regional investment,
          public capital improvement plans, private
          development activity and market expansion
          opportunities across our regional offices.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            "Emerging Developments",
            "Market Expansion",
            "Capital Investment",
            "Competitive Intelligence",
          ].map((item) => (

            <div
              key={item}
              className="rounded-lg border border-white/10 bg-white/5 p-4"
            >

              <p className="text-xs font-semibold">
                {item}
              </p>

              <p className="mt-3 text-[11px] text-neutral-500">
                Research pending
              </p>

            </div>

          ))}

        </div>

      </section>

    </div>
  );
}

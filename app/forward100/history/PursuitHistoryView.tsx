"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { PursuitDecision } from "../data/loadPursuitDecisions";
import {
  formatCurrency,
  type Opportunity,
} from "../types/opportunity";

const categories = [
  {
    status: "Pursuing",
    label: "Pursuing",
    description: "Leadership-approved open pursuits",
    color: "text-[#792b40]",
    badge: "bg-[#792b40]/10 text-[#792b40]",
  },
  {
    status: "Awarded",
    label: "Awarded",
    description: "Successfully secured projects",
    color: "text-emerald-700",
    badge: "bg-emerald-50 text-emerald-700",
  },
  {
    status: "Disregarded",
    label: "Passed",
    description: "Opportunities not pursued",
    color: "text-neutral-600",
    badge: "bg-neutral-100 text-neutral-600",
  },
  {
    status: "Unsuccessful",
    label: "Unsuccessful",
    description: "Pursued but not awarded",
    color: "text-red-700",
    badge: "bg-red-50 text-red-700",
  },
  {
    status: "On Hold",
    label: "On Hold",
    description: "Temporarily inactive opportunities",
    color: "text-amber-700",
    badge: "bg-amber-50 text-amber-700",
  },
];

function getDecisionDate(project: Opportunity) {
  return (
    project.outcomeDate ||
    project.awardDate ||
    project.updatedAt
  );
}

function formatDecisionTimestamp(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value || "Unknown date";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "America/Chicago",
  }).format(date);
}

type DisplayOpportunity = Opportunity & { recordCode?: string };

function getProjectValue(project: Opportunity) {
  return project.status === "Awarded"
    ? project.awardedValue
    : project.estimatedValue;
}

export default function PursuitHistoryView({
  opportunities,
  decisions,
}: {
  opportunities: DisplayOpportunity[];
  decisions: PursuitDecision[];
}) {
  const [year, setYear] = useState("2027");
  const [decision, setDecision] = useState("All");
  const [office, setOffice] = useState("All");
  const [search, setSearch] = useState("");

  // The current project record is authoritative. A project is counted once
  // when its current status is one of the five decisions. Returning it to
  // Active removes it from this register until another decision is selected.
  const historicalProjects = useMemo(() => {
    const uniqueProjects = new Map(
      opportunities.map((project) => [project.id, project])
    );

    return [...uniqueProjects.values()].filter((project) =>
      categories.some((category) => category.status === project.status)
    );
  }, [opportunities]);

  // Keep only the latest decision metadata for the register, even if the
  // project was moved between statuses many times. Never display stale
  // decision metadata that contradicts the current project status.
  const latestDecisionByProject = useMemo(() => {
    const latest = new Map<string, PursuitDecision>();

    for (const entry of decisions) {
      const previous = latest.get(entry.opportunityId);
      if (!previous || Date.parse(entry.decidedAt) > Date.parse(previous.decidedAt)) {
        latest.set(entry.opportunityId, entry);
      }
    }

    return latest;
  }, [decisions]);

  function currentDecision(project: Opportunity) {
    const latest = latestDecisionByProject.get(project.id);
    return latest?.decision === project.status ? latest : undefined;
  }

  const years = Array.from(
    new Set([
      2027,
      ...opportunities.map((project) => project.year),
    ])
  ).sort((a, b) => b - a);

  const annualProjects = historicalProjects.filter(
    (project) =>
      year === "All" ||
      project.year === Number(year)
  );

  const filteredProjects = annualProjects
    .filter((project) => {
      const matchesDecision =
        decision === "All" ||
        project.status === decision;

      const matchesOffice =
        office === "All" ||
        project.office === office;

      const lastDecision = currentDecision(project);
      const searchText = [
        project.name,
        project.city,
        project.state,
        project.client,
        project.market,
        project.outcomeReason,
        lastDecision?.reason,
        lastDecision?.notes,
        lastDecision?.decidedByName,
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesDecision &&
        matchesOffice &&
        searchText.includes(search.toLowerCase())
      );
    })
    .sort((a, b) =>
      (currentDecision(b)?.decidedAt || getDecisionDate(b)).localeCompare(
        currentDecision(a)?.decidedAt || getDecisionDate(a)
      )
    );

  const awarded = annualProjects.filter(
    (project) => project.status === "Awarded"
  );

  const unsuccessful = annualProjects.filter(
    (project) => project.status === "Unsuccessful"
  );

  const completedPursuits =
    awarded.length + unsuccessful.length;

  const winRate =
    completedPursuits > 0
      ? Math.round(
          (awarded.length / completedPursuits) * 100
        )
      : null;

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-end justify-between gap-5">

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#792b40]">
            Forward100 Historical Records
          </p>

          <h1 className="mt-3 text-3xl font-semibold tracking-tight">
            Pursuit History
          </h1>

          <p className="mt-2 text-sm text-neutral-500">
            Current pursuit decisions and project outcomes.
          </p>
        </div>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="rounded-lg border border-neutral-200 bg-white px-4 py-3 text-sm"
        >
          <option value="All">All Years</option>

          {years.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

      </div>

      {/* HISTORICAL SUMMARY */}

      <section className="rounded-xl bg-[#191919] p-7 text-white">

        <p className="text-[10px] uppercase tracking-[0.25em] text-[#c47b90]">
          Pursuit Performance
        </p>

        <div className="mt-6 grid gap-7 sm:grid-cols-3">

          <div>
            <p className="text-xs text-neutral-400">
              Total Decisions
            </p>

            <p className="mt-3 text-4xl font-semibold">
              {annualProjects.length}
            </p>

            <p className="mt-2 text-[10px] text-neutral-500">
              Unique opportunities with a current decision
            </p>
          </div>

          <div>
            <p className="text-xs text-neutral-400">
              Awarded Projects
            </p>

            <p className="mt-3 text-4xl font-semibold">
              {awarded.length}
            </p>
          </div>

          <div>
            <p className="text-xs text-neutral-400">
              Pursuit Win Rate
            </p>

            <p className="mt-3 text-4xl font-semibold">
              {winRate === null
                ? "—"
                : `${winRate}%`}
            </p>

            <p className="mt-2 text-[10px] text-neutral-500">
              Awarded vs. unsuccessful pursuits
            </p>
          </div>

        </div>

      </section>

      {/* DECISION CATEGORIES */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">

        {categories.map((category) => {
          const projects = annualProjects.filter(
            (project) =>
              project.status === category.status
          );


          return (
            <button
              key={category.status}
              onClick={() =>
                setDecision(
                  decision === category.status
                    ? "All"
                    : category.status
                )
              }
              className={`rounded-xl border bg-white p-6 text-left transition hover:border-[#792b40] ${
                decision === category.status
                  ? "border-[#792b40] ring-1 ring-[#792b40]"
                  : "border-neutral-200"
              }`}
            >
              <p className="text-xs font-medium text-neutral-500">
                {category.label}
              </p>

              <p className={`mt-3 text-4xl font-semibold ${category.color}`}>
                {projects.length}
              </p>


              <p className="mt-2 text-[10px] text-neutral-400">
                {category.description}
              </p>
            </button>
          );
        })}

      </div>

      {/* DECISION REGISTER */}

      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

        <div className="border-b border-neutral-100 p-6">

          <h2 className="text-lg font-semibold">
            Decision Register
          </h2>

          <p className="mt-1 text-xs text-neutral-400">
            One record per opportunity, showing its current pursuit decision.
          </p>

          {/* FILTERS */}

          <div className="mt-5 flex flex-wrap gap-3">

            <input
              type="search"
              placeholder="Search opportunities..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="min-w-[200px] flex-1 rounded-md border border-neutral-200 px-4 py-3 text-xs"
            />

            <select
              value={decision}
              onChange={(e) =>
                setDecision(e.target.value)
              }
              className="rounded-md border border-neutral-200 bg-white px-4 py-3 text-xs"
            >
              <option value="All">
                All Decisions
              </option>

              {categories.map((category) => (
                <option
                  key={category.status}
                  value={category.status}
                >
                  {category.label}
                </option>
              ))}
            </select>

            <select
              value={office}
              onChange={(e) =>
                setOffice(e.target.value)
              }
              className="rounded-md border border-neutral-200 bg-white px-4 py-3 text-xs"
            >
              <option value="All">
                All Offices
              </option>

              <option value="Aberdeen">
                Aberdeen
              </option>

              <option value="Sioux Falls">
                Sioux Falls
              </option>

              <option value="Norfolk">
                Norfolk
              </option>

              <option value="Strategic Markets">
                Strategic Markets
              </option>
            </select>

          </div>

        </div>

        {/* HISTORICAL PROJECTS */}

        {filteredProjects.length === 0 ? (

          <div className="px-6 py-20 text-center">

            <p className="text-3xl text-neutral-300">
              ◎
            </p>

            <h3 className="mt-4 text-sm font-semibold">
              No matching pursuit decisions
            </h3>

            <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-neutral-400">
              Projects appear here when one of the five pursuit decisions is selected.
            </p>

          </div>

        ) : (

          <div className="divide-y divide-neutral-100">

            {filteredProjects.map((project) => {
              const lastDecision = currentDecision(project);
              const category = categories.find(
                (item) =>
                  item.status === project.status
              );

              return (
                <Link
                  key={project.id}
                  href={`/forward100/opportunities/${encodeURIComponent(project.slug)}`}
                  className="block p-6 transition hover:bg-neutral-50"
                >

                  <div className="flex flex-wrap items-start justify-between gap-4">

                    <div>

                      <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                        {project.recordCode || project.id}
                      </p>

                      <h3 className="mt-2 text-base font-semibold">
                        {project.name}
                      </h3>

                      <p className="mt-2 text-xs text-neutral-500">
                        {project.city}, {project.state}
                        {" · "}
                        {project.office} Office
                        {" · "}
                        {project.market}
                      </p>

                    </div>

                    <span
                      className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                        category?.badge ||
                        "bg-neutral-100 text-neutral-500"
                      }`}
                    >
                      {category?.label ||
                        project.status}
                    </span>

                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-3">

                    <div>
                      <p className="text-[10px] text-neutral-400">
                        {project.status === "Awarded"
                          ? "Awarded Value"
                          : "Estimated Value"}
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {formatCurrency(
                          getProjectValue(project)
                        )}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-neutral-400">
                        Decision / Record Date
                      </p>

                      <p className="mt-1 text-xs font-medium">
                        {lastDecision
                          ? formatDecisionTimestamp(lastDecision.decidedAt)
                          : getDecisionDate(project)}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] text-neutral-400">
                        Decision Recorded By
                      </p>

                      <p className="mt-1 text-xs font-medium">
                        {lastDecision?.decidedByName || "Not recorded"}
                      </p>
                    </div>

                  </div>

                  {(lastDecision?.reason || project.outcomeReason) && (
                    <div className="mt-5 rounded-md bg-neutral-100 p-4">

                      <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                        Decision Reason
                      </p>

                      <p className="mt-2 text-xs leading-6 text-neutral-600">
                        {lastDecision?.reason || project.outcomeReason}
                      </p>

                    </div>
                  )}

                  {lastDecision?.notes && (
                    <p className="mt-4 whitespace-pre-wrap text-xs leading-6 text-neutral-500">
                      {lastDecision.notes}
                    </p>
                  )}

                  {project.successfulCompetitor && (
                    <p className="mt-4 text-xs text-neutral-500">
                      Successful Contractor:{" "}
                      <span className="font-medium">
                        {project.successfulCompetitor}
                      </span>
                    </p>
                  )}

                  <p className="mt-5 text-xs font-semibold text-[#792b40]">
                    View Opportunity Profile →
                  </p>

                </Link>
              );
            })}

          </div>

        )}

      </section>

    </div>
  );
}
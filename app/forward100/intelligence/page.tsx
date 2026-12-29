
"use client";

import { useState } from "react";
import Link from "next/link";

import {
  intelligenceBriefings,
  intelligenceConfig,
  formatBriefingDate,
  type IntelligenceItem,
} from "../data/intelligence";

// INTELLIGENCE CARD

function IntelligenceCard({
  item,
}: {
  item: IntelligenceItem;
}) {
  const [expanded, setExpanded] = useState(false);

  const categoryColor =
    item.category === "New Opportunity"
      ? "text-[#792b40]"
      : item.category === "Project Update"
        ? "text-blue-700"
        : "text-neutral-500";

  return (
    <article className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

      <div className="p-6">

        <div className="flex flex-wrap items-center justify-between gap-3">

          <p
            className={`text-[10px] font-bold uppercase tracking-[0.15em] ${categoryColor}`}
          >
            {item.category}
          </p>

          <p className="text-[11px] text-neutral-400">
            {item.office} Office
          </p>

        </div>

        <h3 className="mt-4 text-lg font-semibold tracking-tight">
          {item.title}
        </h3>

        <p className="mt-1 text-xs text-neutral-400">
          {item.location}
        </p>

        <p className="mt-4 text-sm leading-6 text-neutral-600">
          {item.summary}
        </p>

        <div className="mt-5 border-l-2 border-[#792b40] bg-neutral-50 px-4 py-3">

          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            Recommended Action
          </p>

          <p className="mt-2 text-sm leading-6 text-neutral-700">
            {item.recommendedAction}
          </p>

        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

          <button
            onClick={() => setExpanded(!expanded)}
            aria-expanded={expanded}
            className="flex items-center gap-2 text-xs font-semibold text-[#792b40] hover:underline"
          >
            {expanded ? "Hide Details" : "View Details"}

            <span
              className={`inline-block transition-transform ${
                expanded ? "rotate-180" : ""
              }`}
            >
              ↓
            </span>

          </button>

          {item.opportunitySlug && (
            <Link
              href={`/forward100/opportunities/${item.opportunitySlug}`}
              className="text-xs font-semibold text-neutral-500 hover:text-[#792b40]"
            >
              View Opportunity →
            </Link>
          )}

        </div>

      </div>

      {/* EXPANDED RESEARCH DETAILS */}

      {expanded && (

        <div className="space-y-6 border-t border-neutral-200 bg-neutral-50 p-6">

          <div>

            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Research Summary
            </p>

            <p className="mt-3 text-sm leading-7 text-neutral-600">
              {item.details}
            </p>

          </div>

          <div className="grid gap-5 sm:grid-cols-2">

            <div>

              <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                Regional Office
              </p>

              <p className="mt-2 text-sm font-semibold">
                {item.office}
              </p>

            </div>

            <div>

              <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                Estimated Project Value
              </p>

              <p className="mt-2 text-sm font-semibold">
                {item.estimatedValue === null
                  ? "Not yet determined"
                  : item.estimatedValue.toLocaleString(
                      "en-US",
                      {
                        style: "currency",
                        currency: "USD",
                        maximumFractionDigits: 0,
                      }
                    )}
              </p>

            </div>

          </div>

          <div>

            <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Research Sources
            </p>

            {item.sources.length > 0 ? (

              <div className="mt-3 space-y-3">

                {item.sources.map((source, index) => (

                  <a
                    key={`${source.url}-${index}`}
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded-md border border-neutral-200 bg-white p-4 transition-colors hover:border-[#792b40]"
                  >

                    <p className="text-sm font-semibold text-[#792b40]">
                      {source.title} ↗
                    </p>

                    <p className="mt-2 text-xs text-neutral-400">
                      {formatBriefingDate(source.date)}
                    </p>

                  </a>

                ))}

              </div>

            ) : (

              <p className="mt-3 text-xs leading-6 text-neutral-500">
                No verified research sources are
                attached to this demonstration record.
              </p>

            )}

          </div>

        </div>

      )}

    </article>
  );
}

// MAIN INTELLIGENCE PAGE

export default function IntelligencePage() {

  const briefings = [...intelligenceBriefings].sort(
    (a, b) => b.date.localeCompare(a.date)
  );

  const latestBriefing = briefings[0];

  const [selectedId, setSelectedId] = useState(
    latestBriefing?.id ?? ""
  );

  const [showArchive, setShowArchive] = useState(false);

  const selectedBriefing =
    briefings.find(
      (briefing) => briefing.id === selectedId
    ) ?? latestBriefing;

  if (!selectedBriefing) {
    return (
      <div className="rounded-xl border border-neutral-200 bg-white p-8">
        <h1 className="text-2xl font-semibold">
          AI Intelligence
        </h1>
        <p className="mt-3 text-sm text-neutral-500">
          No intelligence briefings are available yet.
        </p>
      </div>
    );
  }

  const isLatest =
    selectedBriefing.id === latestBriefing.id;

  const newOpportunities =
    selectedBriefing.items.filter(
      (item) => item.category === "New Opportunity"
    ).length;

  const projectUpdates =
    selectedBriefing.items.filter(
      (item) => item.category === "Project Update"
    ).length;

  const marketSignals =
    selectedBriefing.items.filter(
      (item) => item.category === "Market Signal"
    ).length;

  const previousBriefings = briefings.filter(
    (briefing) => briefing.id !== latestBriefing.id
  );

  const visibleArchive = showArchive
    ? previousBriefings
    : previousBriefings.slice(0, 3);

  function selectBriefing(id: string) {
    setSelectedId(id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <div className="space-y-8">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-end justify-between gap-5">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#792b40]">
            Forward100 / Strategic Intelligence
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            AI Intelligence
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-500">
            Regional market research, opportunity
            discovery and actionable business
            development intelligence.
          </p>

        </div>

        <div className="text-right">

          <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            Reporting Date
          </p>

          <p className="mt-2 text-sm font-semibold">
            {formatBriefingDate(
              selectedBriefing.date
            )}
          </p>

          {!isLatest && (

            <button
              onClick={() =>
                selectBriefing(latestBriefing.id)
              }
              className="mt-2 text-xs font-semibold text-[#792b40] hover:underline"
            >
              Return to Latest Briefing
            </button>

          )}

        </div>

      </div>

      {/* DEMONSTRATION WATERMARK */}

      {!intelligenceConfig.liveResearch && (

        <div
          className="pointer-events-none fixed inset-0 z-50 flex select-none items-center justify-center overflow-hidden md:pl-[270px]"
          role="note"
          aria-label="Demonstration intelligence. Automated research is not connected."
        >

          <div className="-rotate-[25deg] text-center text-[#792b40] opacity-[0.14]">

            <p className="whitespace-nowrap text-[9vw] font-black uppercase leading-none tracking-tight md:text-[6vw]">
              Demonstration
            </p>

            <p className="mt-4 whitespace-nowrap text-[3vw] font-bold uppercase tracking-[0.2em] md:text-[1.5vw]">
              Illustrative Intelligence Only
            </p>

          </div>

        </div>

      )}

      {/* DAILY EXECUTIVE BRIEFING */}

      <section className="relative overflow-hidden rounded-xl bg-[#191919] p-8 text-white md:p-10">

        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "35px 35px",
          }}
        />

        <div className="relative">

          <div className="flex flex-wrap items-center justify-between gap-4">

            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c47b90]">
              {isLatest
                ? "Daily Executive Briefing"
                : "Archived Executive Briefing"}
            </p>

            <p className="text-xs text-neutral-400">
              {formatBriefingDate(
                selectedBriefing.date
              )}
            </p>

          </div>

          <h2 className="mt-6 text-3xl font-semibold tracking-tight md:text-4xl">
            {selectedBriefing.headline}
          </h2>

          <p className="mt-5 max-w-4xl text-sm leading-8 text-neutral-300">
            {selectedBriefing.summary}
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-7">

            <div>

              <p className="text-3xl font-semibold text-[#c47b90] md:text-4xl">
                {String(newOpportunities).padStart(2, "0")}
              </p>

              <p className="mt-3 text-xs leading-5 text-neutral-400">
                New Opportunities
              </p>

            </div>

            <div>

              <p className="text-3xl font-semibold md:text-4xl">
                {String(projectUpdates).padStart(2, "0")}
              </p>

              <p className="mt-3 text-xs leading-5 text-neutral-400">
                Project Updates
              </p>

            </div>

            <div>

              <p className="text-3xl font-semibold md:text-4xl">
                {String(marketSignals).padStart(2, "0")}
              </p>

              <p className="mt-3 text-xs leading-5 text-neutral-400">
                Market Signals
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* INTELLIGENCE FINDINGS */}

      <section className="space-y-4">

        <div className="flex flex-wrap items-end justify-between gap-4">

          <div>

            <h2 className="text-xl font-semibold">
              {isLatest
                ? "Latest Intelligence"
                : "Intelligence Findings"}
            </h2>

            <p className="mt-2 text-sm text-neutral-500">
              Relevant findings and recommended
              business development actions.
            </p>

          </div>

          <p className="text-xs text-neutral-400">
            {selectedBriefing.items.length} Findings
          </p>

        </div>

        {selectedBriefing.items.length > 0 ? (

          <div className="grid items-start gap-4 xl:grid-cols-2">

            {selectedBriefing.items.map((item) => (

              <IntelligenceCard
                key={item.id}
                item={item}
              />

            ))}

          </div>

        ) : (

          <div className="rounded-xl border border-neutral-200 bg-white p-8 text-center">

            <h3 className="text-base font-semibold">
              No Significant Findings
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-neutral-500">
              No additional intelligence findings
              requiring executive attention are
              included in this briefing.
            </p>

          </div>

        )}

      </section>

      {/* PREVIOUS BRIEFINGS */}

      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 p-6">

          <div>

            <h2 className="text-lg font-semibold">
              Previous Briefings
            </h2>

            <p className="mt-2 text-xs text-neutral-400">
              Review historical daily intelligence reports.
            </p>

          </div>

          {previousBriefings.length > 3 && (

            <button
              onClick={() =>
                setShowArchive(!showArchive)
              }
              className="text-xs font-semibold text-[#792b40] hover:underline"
            >
              {showArchive
                ? "Show Less"
                : "View Full Archive →"}
            </button>

          )}

        </div>

        <div className="divide-y divide-neutral-100">

          {visibleArchive.map((briefing) => (

            <button
              key={briefing.id}
              onClick={() =>
                selectBriefing(briefing.id)
              }
              className={`flex w-full items-center justify-between gap-5 px-6 py-5 text-left transition-colors ${
                selectedId === briefing.id
                  ? "bg-[#792b40]/5"
                  : "hover:bg-neutral-50"
              }`}
            >

              <div>

                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  {formatBriefingDate(briefing.date)}
                </p>

                <p className="mt-2 text-sm font-semibold">
                  {briefing.headline}
                </p>

              </div>

              <div className="flex shrink-0 items-center gap-5">

                <span className="hidden text-xs text-neutral-400 sm:inline">
                  {briefing.items.length} Findings
                </span>

                <span className="text-[#792b40]">
                  →
                </span>

              </div>

            </button>

          ))}

          {previousBriefings.length === 0 && (

            <p className="p-6 text-sm text-neutral-400">
              No previous briefings available.
            </p>

          )}

        </div>

      </section>

      {/* RESEARCH STATUS */}

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-neutral-200 pt-5">

        <div className="flex items-center gap-3">

          <span
            className={`h-2 w-2 rounded-full ${
              intelligenceConfig.liveResearch
                ? "bg-emerald-500"
                : "bg-neutral-400"
            }`}
          />

          <p className="text-[11px] text-neutral-500">
            {intelligenceConfig.liveResearch
              ? "Automated Research Active"
              : "Automated Research Not Connected"}
          </p>

        </div>

        <p className="text-[11px] text-neutral-400">
          Planned Research Schedule:{" "}
          {intelligenceConfig.researchFrequency}
          {" · "}
          {intelligenceConfig.researchTime}
        </p>

      </div>

      <p className="text-[10px] leading-5 text-neutral-400">
        Forward100 — Internal Strategic Intelligence.
        Research findings should be independently
        verified before business decisions are made.
      </p>

    </div>
  );
}

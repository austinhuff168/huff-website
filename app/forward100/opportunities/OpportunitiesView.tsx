"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import OpportunityMap from "../components/OpportunityMap";

import {
  formatCurrency,
  formatEstimatedValue,
  getPriorityScore,
  getPriorityLevel,
  getWeightedValue,
} from "../types/opportunity";

import type { Opportunity } from "../types/opportunity";

type DisplayOpportunity = Opportunity & { recordCode?: string };

const offices = [
  "All",
  "Aberdeen",
  "Sioux Falls",
  "Norfolk",
  "Strategic Markets",
];

const markets = [
  "All",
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

const deliveryMethods = [
  "All",
  "Design-Build",
  "CMAR",
  "Negotiated",
  "Hard Bid",
  "Design Only",
  "Undetermined",
];

const statuses = [
  "Open Pipeline",
  "All",
  "Active",
  "Pursuing",
  "Awarded",
  "Disregarded",
  "Unsuccessful",
  "On Hold",
];

const priorities = [
  "All",
  "High",
  "Medium",
  "Low",
];

const selectClass =
  "w-full rounded-md border border-neutral-200 bg-white px-3 py-2.5 text-xs text-neutral-700 outline-none focus:border-[#792b40]";

function PriorityBadge({
  project,
}: {
  project: Opportunity;
}) {
  const score = getPriorityScore(project);
  const priority = getPriorityLevel(score);

  const color =
    score >= 75
      ? "bg-orange-50 text-orange-700"
      : score >= 50
      ? "bg-amber-50 text-amber-700"
      : "bg-neutral-100 text-neutral-600";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md px-2.5 py-1.5 text-[10px] font-semibold ${color}`}
    >
      {priority} · {score}
    </span>
  );
}

function StatusBadge({
  status,
}: {
  status: string;
}) {
  const colors: Record<string, string> = {
    Active: "bg-blue-50 text-blue-700",
    Pursuing: "bg-[#792b40]/10 text-[#792b40]",
    Awarded: "bg-emerald-50 text-emerald-700",
    Disregarded: "bg-neutral-100 text-neutral-500",
    Unsuccessful: "bg-red-50 text-red-700",
    "On Hold": "bg-amber-50 text-amber-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-md px-2.5 py-1.5 text-[10px] font-semibold ${
        colors[status] ||
        "bg-neutral-100 text-neutral-600"
      }`}
    >
      {status}
    </span>
  );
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

      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-neutral-500">
        {label}
      </p>

      <p className="mt-4 text-3xl font-semibold tracking-tight text-neutral-900">
        {value}
      </p>

      <p className="mt-3 text-xs text-neutral-400">
        {subtitle}
      </p>

    </div>
  );
}

function Filter({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div>

      <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
        {label}
      </label>

      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={selectClass}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

    </div>
  );
}

export default function OpportunitiesView({
  opportunities,
}: {
  opportunities: DisplayOpportunity[];
}) {

  // FILTER STATES

  const [search, setSearch] = useState("");
  const [year, setYear] = useState("2027");
  const [office, setOffice] = useState("All");
  const [market, setMarket] = useState("All");
  const [delivery, setDelivery] = useState("All");
  const [priority, setPriority] = useState("All");
  const [status, setStatus] = useState("Open Pipeline");
  const [sort, setSort] = useState("priority");

  // LIST / BOARD VIEW

  const [view, setView] = useState<"list" | "board">(
    "list"
  );

  // PROJECT PREVIEW

  const [selected, setSelected] =
    useState<DisplayOpportunity | null>(null);

  // AVAILABLE YEARS

  const years = [
    "All",
    ...Array.from(
      new Set([
        "2027",
        ...opportunities.map((p) => String(p.year)),
      ])
    ).sort(),
  ];

  // FILTERED OPPORTUNITIES

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const results = opportunities.filter((project) => {

      const searchable = [
        project.name,
        project.description,
        project.client,
        project.city,
        project.state,
        project.office,
        project.market,
        project.architect,
        project.developer,
        project.deliveryMethod,
        project.assignedTo,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchable.includes(query);

      const matchesYear =
        year === "All" ||
        String(project.year) === year;

      const matchesOffice =
        office === "All" ||
        project.office === office;

      const matchesMarket =
        market === "All" ||
        project.market === market;

      const matchesDelivery =
        delivery === "All" ||
        project.deliveryMethod === delivery;

      const matchesPriority =
        priority === "All" ||
        getPriorityLevel(
          getPriorityScore(project)
        ).toLowerCase() === priority.toLowerCase();

      const matchesStatus =
        status === "All" ||
        (status === "Open Pipeline" && (project.status === "Active" || project.status === "Pursuing")) ||
        project.status === status;

      return (
        matchesSearch &&
        matchesYear &&
        matchesOffice &&
        matchesMarket &&
        matchesDelivery &&
        matchesPriority &&
        matchesStatus
      );
    });

    results.sort((a, b) => {
      const rank = (p: DisplayOpportunity) => p.status === "Pursuing" ? 0 : p.status === "Active" ? 1 : 2;
      if (rank(a) !== rank(b)) return rank(a) - rank(b);


      if (sort === "value") {
        return (
          (b.estimatedValue ?? -1) -
          (a.estimatedValue ?? -1)
        );
      }

      if (sort === "name") {
        return a.name.localeCompare(b.name);
      }

      if (sort === "updated") {
        return b.updatedAt.localeCompare(a.updatedAt);
      }

      return (
        getPriorityScore(b) -
        getPriorityScore(a)
      );
    });

    return results;

  }, [
    opportunities,
    search,
    year,
    office,
    market,
    delivery,
    priority,
    status,
    sort,
  ]);

  // PIPELINE METRICS

  // Even when historical statuses are selected, only open projects count.
  const openFiltered = filtered.filter(
    (p) => p.status === "Active" || p.status === "Pursuing"
  );

  const knownValueCount = openFiltered.filter(
    (p) => p.estimatedValue !== null && Number.isFinite(p.estimatedValue)
  ).length;

  const totalValue = openFiltered.reduce((total, p) => total + (p.estimatedValue ?? 0), 0);

  const weightedCount = openFiltered.filter(
    (p) => getWeightedValue(p) !== null
  ).length;

  const weightedValue = openFiltered.reduce((total, p) => total + (getWeightedValue(p) ?? 0), 0);

  const highPriority = openFiltered.filter(
    (p) => getPriorityScore(p) >= 75
  ).length;

  // RESET FILTERS

  function resetFilters() {
    setSearch("");
    setYear("2027");
    setOffice("All");
    setMarket("All");
    setDelivery("All");
    setPriority("All");
    setStatus("Open Pipeline");
    setSort("priority");
  }

  // CSV EXPORT

  function exportCSV() {

    const headers = [
      "Project ID",
      "Project Name",
      "Year",
      "City",
      "State",
      "Office",
      "Market",
      "Client",
      "Estimated Value",
      "Weighted Value",
      "Delivery Method",
      "Stage",
      "Priority Score",
      "Status",
      "Assigned Executive",
      "Verification",
      "Recommended Action",
    ];

    function escapeCSV(value: unknown) {

      let text = String(value ?? "");

      if (/^[\s]*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    }

    const rows = filtered.map((project) => [
      project.recordCode || project.id,
      project.name,
      project.year,
      project.city,
      project.state,
      project.office,
      project.market,
      project.client,
      project.estimatedValue,
      getWeightedValue(project),
      project.deliveryMethod,
      project.stage,
      getPriorityScore(project),
      project.status,
      project.assignedTo,
      project.verificationStatus,
      project.recommendedAction,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row.map(escapeCSV).join(",")
      )
      .join("\r\n");

    const blob = new Blob(
      ["\uFEFF", csv],
      {
        type: "text/csv;charset=utf-8;",
      }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download =
      `Forward100-Opportunities-${year}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  return (
    <div className="space-y-7">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-end justify-between gap-5">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#792b40]">
            Forward100 / Strategic Pipeline
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-neutral-900">
            Opportunities
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-500">
            Identify, evaluate and pursue strategic
            opportunities across Huff Construction's
            regional markets and affiliated businesses.
          </p>

        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={exportCSV}
            className="rounded-md border border-neutral-200 bg-white px-5 py-3 text-xs font-semibold text-neutral-700 transition-colors hover:border-[#792b40] hover:text-[#792b40]"
          >
            Export CSV
          </button>

          <button
            disabled
            title="Available after database integration"
            className="rounded-md bg-[#792b40] px-5 py-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add Opportunity
          </button>

        </div>

      </div>

      {/* PIPELINE METRICS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <Metric
          label="Open Pipeline"
          value={
            formatCurrency(
              totalValue
            )
          }
          subtitle={`${knownValueCount} of ${openFiltered.length} with values · ${openFiltered.filter((p) => p.financialEstimate?.kind === "ai-estimate").length} AI estimates`}
        />

        <Metric
          label="Weighted Pipeline"
          value={
            formatCurrency(
              weightedValue
            )
          }
          subtitle={`${weightedCount} of ${openFiltered.length} assessed`}
        />

        <Metric
          label="Opportunities"
          value={filtered.length}
          subtitle="Matching current filters"
        />

        <Metric
          label="High Priority"
          value={highPriority}
          subtitle="Open projects scoring 75 or greater"
        />

      </div>

      {/* FILTER PANEL */}

      <section className="rounded-xl border border-neutral-200 bg-white">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4">

          <div>

            <h2 className="text-sm font-semibold">
              Opportunity Filters
            </h2>

            <p className="mt-1 text-xs text-neutral-400">
              Filters apply to the register and regional map.
            </p>

          </div>

          <button
            onClick={resetFilters}
            className="text-xs font-semibold text-[#792b40] hover:underline"
          >
            Reset Filters
          </button>

        </div>

        <div className="space-y-5 p-5">

          {/* SEARCH */}

          <div className="relative">

            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search projects, clients, locations, architects..."
              className="w-full rounded-md border border-neutral-200 bg-neutral-50 py-3 pl-11 pr-4 text-sm outline-none transition-colors focus:border-[#792b40] focus:bg-white"
            />

          </div>

          {/* FILTER DROPDOWNS */}

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">

            <Filter
              label="Year"
              value={year}
              options={years}
              onChange={setYear}
            />

            <Filter
              label="Regional Office"
              value={office}
              options={offices}
              onChange={setOffice}
            />

            <Filter
              label="Market Sector"
              value={market}
              options={markets}
              onChange={setMarket}
            />

            <Filter
              label="Delivery Method"
              value={delivery}
              options={deliveryMethods}
              onChange={setDelivery}
            />

            <Filter
              label="Priority"
              value={priority}
              options={priorities}
              onChange={setPriority}
            />

            <Filter
              label="Pursuit Status"
              value={status}
              options={statuses}
              onChange={setStatus}
            />

          </div>

        </div>

      </section>

      {/* OPPORTUNITY REGISTER */}

      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

        {/* REGISTER HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 p-5">

          <div>

            <h2 className="text-lg font-semibold tracking-tight">
              Opportunity Register
            </h2>

            <p className="mt-1 text-xs text-neutral-400">
              Showing {filtered.length} of{" "}
              {opportunities.length} opportunities
            </p>

          </div>

          <div className="flex flex-wrap items-center gap-3">

            {/* SORT */}

            <select
              aria-label="Sort opportunities"
              value={sort}
              onChange={(e) =>
                setSort(e.target.value)
              }
              className="rounded-md border border-neutral-200 bg-white px-3 py-2.5 text-xs outline-none"
            >
              <option value="priority">
                Sort: Priority
              </option>

              <option value="value">
                Sort: Project Value
              </option>

              <option value="name">
                Sort: Project Name
              </option>

              <option value="updated">
                Sort: Recently Updated
              </option>
            </select>

            {/* LIST / BOARD TOGGLE */}

            <div className="flex rounded-md border border-neutral-200 bg-neutral-50 p-1">

              <button
                onClick={() => setView("list")}
                aria-pressed={view === "list"}
                className={`flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold transition-colors ${
                  view === "list"
                    ? "bg-[#792b40] text-white"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-4 w-4"
                >
                  <path d="M8 6h13M8 12h13M8 18h13" />
                  <path d="M3 6h1M3 12h1M3 18h1" />
                </svg>

                List

              </button>

              <button
                onClick={() => setView("board")}
                aria-pressed={view === "board"}
                className={`flex items-center gap-2 rounded px-4 py-2 text-xs font-semibold transition-colors ${
                  view === "board"
                    ? "bg-[#792b40] text-white"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-4 w-4"
                >
                  <rect
                    x="3"
                    y="4"
                    width="5"
                    height="16"
                    rx="1"
                  />

                  <rect
                    x="10"
                    y="4"
                    width="5"
                    height="11"
                    rx="1"
                  />

                  <rect
                    x="17"
                    y="4"
                    width="4"
                    height="14"
                    rx="1"
                  />
                </svg>

                Board

              </button>

            </div>

          </div>

        </div>

        {/* EMPTY STATE */}

        {filtered.length === 0 && (
          <div className="px-6 py-16 text-center">

            <p className="text-sm font-semibold text-neutral-700">
              No matching opportunities
            </p>

            <p className="mt-2 text-xs text-neutral-400">
              Try adjusting your search or filters.
            </p>

            <button
              onClick={resetFilters}
              className="mt-5 rounded-md bg-[#792b40] px-4 py-2.5 text-xs font-semibold text-white"
            >
              Reset Filters
            </button>

          </div>
        )}

        {/* LIST VIEW */}

        {view === "list" && filtered.length > 0 && (

          <div className="max-h-[600px] overflow-auto">

            <table className="w-full min-w-[1050px] text-left">

              <thead className="sticky top-0 z-10 bg-neutral-50">

                <tr className="border-b border-neutral-200">

                  {[
                    "Project",
                    "Regional Office",
                    "Market",
                    "Est. Value",
                    "Delivery",
                    "Stage",
                    "Priority",
                    "Status",
                    "",
                  ].map((heading, index) => (
                    <th
                      key={index}
                      className="whitespace-nowrap px-5 py-4 text-[10px] font-semibold uppercase tracking-wider text-neutral-500"
                    >
                      {heading}
                    </th>
                  ))}

                </tr>

              </thead>

              <tbody className="divide-y divide-neutral-100">

                {filtered.map((project) => (

                  <tr
                    key={project.id}
                    className="transition-colors hover:bg-neutral-50"
                  >

                    {/* PROJECT NAME */}

                    <td className="px-5 py-5">

                      <button
                        onClick={() =>
                          setSelected(project)
                        }
                        className="text-left text-sm font-semibold text-neutral-900 hover:text-[#792b40]"
                      >
                        {project.name}
                      </button>

                      <p className="mt-1 whitespace-nowrap text-[11px] text-neutral-400">
                        {project.city}, {project.state}
                      </p>

                      <p className="mt-1 text-[10px] text-neutral-400">
                        {project.recordCode || project.id}
                      </p>

                    </td>

                    {/* OFFICE */}

                    <td className="whitespace-nowrap px-5 py-5 text-xs font-medium text-neutral-600">
                      {project.office}
                    </td>

                    {/* MARKET */}

                    <td className="whitespace-nowrap px-5 py-5 text-xs text-neutral-600">
                      {project.market}
                    </td>

                    {/* VALUE */}

                    <td className="whitespace-nowrap px-5 py-5 text-sm font-semibold text-neutral-900">
                      {formatEstimatedValue(project)}
                    </td>

                    {/* DELIVERY */}

                    <td className="whitespace-nowrap px-5 py-5 text-xs text-neutral-600">
                      {project.deliveryMethod}
                    </td>

                    {/* STAGE */}

                    <td className="whitespace-nowrap px-5 py-5 text-xs text-neutral-600">
                      {project.stage}
                    </td>

                    {/* PRIORITY */}

                    <td className="px-5 py-5">
                      <PriorityBadge project={project} />
                    </td>

                    {/* STATUS */}

                    <td className="px-5 py-5">
                      <StatusBadge status={project.status} />
                    </td>

                    {/* VIEW PROJECT */}

                    <td className="px-5 py-5">

                      <Link
                        href={`/forward100/opportunities/${encodeURIComponent(
                          project.slug
                        )}`}
                        className="whitespace-nowrap text-xs font-semibold text-[#792b40] hover:underline"
                      >
                        View →
                      </Link>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

        {/* BOARD VIEW */}

        {view === "board" && filtered.length > 0 && (

          <div className="overflow-x-auto bg-neutral-50 p-5">

            <div className="grid min-w-[1000px] grid-cols-4 gap-4">

              {offices
                .filter((item) => item !== "All")
                .map((officeName) => {

                  const officeProjects = filtered.filter(
                    (project) =>
                      project.office === officeName
                  );

                  const officeValue = openFiltered.filter((project) => project.office === officeName).reduce((total, project) => total + (project.estimatedValue ?? 0), 0);

                  return (

                    <div
                      key={officeName}
                      className="rounded-lg border border-neutral-200 bg-neutral-100"
                    >

                      {/* COLUMN HEADER */}

                      <div className="border-b border-neutral-200 p-4">

                        <div className="flex items-center justify-between gap-2">

                          <h3 className="text-sm font-semibold">
                            {officeName}
                          </h3>

                          <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-neutral-500">
                            {officeProjects.length}
                          </span>

                        </div>

                        <p className="mt-2 text-xs font-medium text-[#792b40]">
                          {formatCurrency(
                            officeValue
                          )}
                        </p>

                      </div>

                      {/* PROJECT CARDS */}

                      <div className="max-h-[550px] space-y-3 overflow-y-auto p-3">

                        {officeProjects.length === 0 && (
                          <div className="rounded-md border border-dashed border-neutral-300 px-3 py-8 text-center">

                            <p className="text-xs text-neutral-400">
                              No opportunities
                            </p>

                          </div>
                        )}

                        {officeProjects.map((project) => (

                          <button
                            key={project.id}
                            onClick={() =>
                              setSelected(project)
                            }
                            className="block w-full rounded-lg border border-neutral-200 bg-white p-4 text-left shadow-sm transition-all hover:border-[#792b40] hover:shadow-md"
                          >

                            <div className="flex flex-wrap items-center justify-between gap-2">

                              <span className="text-[9px] font-semibold uppercase tracking-wider text-neutral-400">
                                {project.market}
                              </span>

                              <PriorityBadge project={project} />

                            </div>

                            <h4 className="mt-4 text-sm font-semibold leading-5">
                              {project.name}
                            </h4>

                            <p className="mt-2 text-[11px] text-neutral-400">
                              {project.city}, {project.state}
                            </p>

                            <p className="mt-5 text-xl font-semibold">
                              {formatEstimatedValue(project)}
                            </p>

                            <div className="mt-4 space-y-2 border-t border-neutral-100 pt-3">

                              <p className="text-[11px] text-neutral-500">
                                {project.deliveryMethod}
                              </p>

                              <p className="text-[11px] text-neutral-500">
                                {project.stage}
                              </p>

                            </div>

                            <div className="mt-4 flex items-center justify-between gap-2">

                              <StatusBadge status={project.status} />

                              <span className="text-[10px] font-semibold text-[#792b40]">
                                Preview →
                              </span>

                            </div>

                          </button>

                        ))}

                      </div>

                    </div>

                  );
                })}

            </div>

          </div>

        )}

        {/* REGISTER FOOTER */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 px-5 py-4">

          <p className="text-[11px] text-neutral-400">
            Select a project name to open its quick profile.
          </p>

          <p className="text-xs font-medium text-neutral-600">
            Open pipeline total:{" "}
            <span className="font-semibold text-[#792b40]">
              {formatCurrency(
                totalValue
              )}
            </span>
          </p>

        </div>

      </section>

      {/* PERMANENT REGIONAL MAP */}

      <section className="space-y-4 pt-3">

        <div className="flex flex-wrap items-end justify-between gap-4">

          <div>

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#792b40]">
              Geographic Intelligence
            </p>

            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-900">
              Regional Opportunity Map
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-500">
              Explore the geographic distribution of
              opportunities across our regional offices
              and strategic markets.
            </p>

          </div>

          <div className="flex items-center gap-2 rounded-md border border-neutral-200 bg-white px-4 py-2.5">

            <span className="h-2 w-2 rounded-full bg-[#792b40]" />

            <span className="text-xs font-medium text-neutral-500">
              Synchronized with register
            </span>

          </div>

        </div>

        <OpportunityMap opportunities={filtered} />

      </section>

      {/* PROJECT QUICK PROFILE DRAWER */}

      {selected && (

        <div className="fixed inset-0 z-[100]">

          {/* BACKDROP */}

          <button
            type="button"
            aria-label="Close project preview"
            onClick={() => setSelected(null)}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          {/* DRAWER */}

          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Project quick profile"
            className="absolute right-0 top-0 flex h-full w-full max-w-[520px] flex-col bg-white shadow-2xl"
          >

            {/* DRAWER HEADER */}

            <div className="bg-[#191919] p-7 text-white">

              <div className="flex items-start justify-between gap-5">

                <div>

                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#c47b90]">
                    {selected.recordCode || selected.id}
                  </p>

                  <h2 className="mt-4 text-2xl font-semibold leading-tight">
                    {selected.name}
                  </h2>

                  <p className="mt-3 text-xs text-neutral-400">
                    {selected.city}, {selected.state}
                    {" · "}
                    {selected.office}
                  </p>

                </div>

                <button
                  onClick={() => setSelected(null)}
                  aria-label="Close project preview"
                  className="rounded-md bg-white/10 px-3 py-2 text-lg text-white hover:bg-white/20"
                >
                  ×
                </button>

              </div>

              <div className="mt-7 grid grid-cols-2 gap-5 border-t border-white/10 pt-6">

                <div>

                  <p className="text-xs text-neutral-400">
                    Estimated Value
                  </p>

                  <p className="mt-2 text-3xl font-semibold">
                    {formatEstimatedValue(selected)}
                  </p>

                </div>

                <div>

                  <p className="text-xs text-neutral-400">
                    Priority Score
                  </p>

                  <p className="mt-2 text-3xl font-semibold">
                    {getPriorityScore(selected)}

                    <span className="text-sm text-neutral-500">
                      /100
                    </span>

                  </p>

                </div>

              </div>

            </div>

            {/* DRAWER CONTENT */}

            <div className="flex-1 space-y-7 overflow-y-auto p-7">

              {/* STATUS */}

              <div className="flex flex-wrap gap-2">

                <StatusBadge status={selected.status} />

                <PriorityBadge project={selected} />

                <span className="rounded-md bg-neutral-100 px-2.5 py-1.5 text-[10px] font-medium text-neutral-600">
                  {selected.verificationStatus}
                </span>

              </div>

              {/* DESCRIPTION */}

              <section>

                <h3 className="text-sm font-semibold">
                  Project Overview
                </h3>

                <p className="mt-3 text-sm leading-7 text-neutral-500">
                  {selected.description ||
                    "Project description pending further research."}
                </p>

              </section>

              {/* PROJECT INFORMATION */}

              <section>

                <h3 className="text-sm font-semibold">
                  Project Information
                </h3>

                <div className="mt-4 divide-y divide-neutral-100">

                  {[
                    ["Client", selected.client],
                    ["Architect", selected.architect],
                    ["Developer", selected.developer],
                    ["Market", selected.market],
                    ["Delivery", selected.deliveryMethod],
                    ["Stage", selected.stage],
                    ["Office", selected.office],
                    ["Assigned To", selected.assignedTo],
                    [
                      "Verification",
                      selected.verificationStatus,
                    ],
                    [
                      "Last Researched",
                      selected.lastResearched,
                    ],
                    [
                      "Anticipated Start",
                      selected.anticipatedStartDate,
                    ],
                  ].map(([label, value]) => (

                    <div
                      key={label}
                      className="flex justify-between gap-5 py-3"
                    >

                      <span className="text-xs text-neutral-400">
                        {label}
                      </span>

                      <span className="text-right text-xs font-medium text-neutral-700">
                        {value || "Undetermined"}
                      </span>

                    </div>

                  ))}

                </div>

              </section>

              {/* APPLICABLE BUSINESSES */}

              <section>

                <h3 className="text-sm font-semibold">
                  Applicable Huff Businesses
                </h3>

                <div className="mt-3 flex flex-wrap gap-2">

                  {selected.divisions.map((division) => (

                    <span
                      key={division}
                      className="rounded-md bg-[#792b40]/10 px-3 py-2 text-xs font-medium text-[#792b40]"
                    >
                      Huff {division}
                    </span>

                  ))}

                </div>

              </section>

              {/* RECOMMENDED ACTION */}

              <section className="rounded-lg bg-[#792b40] p-5 text-white">

                <p className="text-[10px] font-semibold uppercase tracking-wider text-white/60">
                  Recommended Next Action
                </p>

                <p className="mt-3 text-sm font-medium leading-6">
                  {selected.recommendedAction ||
                    "Further project research required."}
                </p>

              </section>

              {/* AI INTELLIGENCE */}

              <section className="rounded-lg bg-[#191f26] p-5 text-white">

                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#c47b90]">
                  Forward100 Intelligence
                </p>

                <p className="mt-3 text-xs leading-6 text-neutral-300">
                  {selected.aiSummary ||
                    "Automated research has not yet been completed for this opportunity."}
                </p>

              </section>

              {/* SOURCES */}

              <section>

                <h3 className="text-sm font-semibold">
                  Research Sources
                </h3>

                {selected.sources.length === 0 ? (

                  <p className="mt-3 text-xs text-neutral-400">
                    No supporting sources attached.
                  </p>

                ) : (

                  <div className="mt-4 space-y-3">

                    {selected.sources.map((source) => (

                      <div
                        key={source.id}
                        className="rounded-md border border-neutral-200 p-4"
                      >

                        <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                          {source.publisher}
                        </p>

                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 block text-xs font-semibold text-[#792b40] hover:underline"
                        >
                          {source.title} ↗
                        </a>

                        <p className="mt-2 text-xs leading-5 text-neutral-500">
                          {source.summary}
                        </p>

                      </div>

                    ))}

                  </div>

                )}

              </section>

            </div>

            {/* DRAWER FOOTER */}

            <div className="border-t border-neutral-200 bg-white p-5">

              <Link
                href={`/forward100/opportunities/${encodeURIComponent(
                  selected.slug
                )}`}
                className="block w-full rounded-md bg-[#792b40] px-5 py-3.5 text-center text-sm font-semibold text-white transition-colors hover:bg-[#602033]"
              >
                View Full Project Profile →
              </Link>

            </div>

          </aside>

        </div>

      )}

    </div>
  );
}

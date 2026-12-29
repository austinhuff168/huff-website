
"use client";

import { useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";

import {
  revenueHistory,
  growthConfig,
  businessUnits,
  getTotalRevenue,
  formatMillions,
  formatDollars,
  calculateGrowth,
  formatGrowth,
} from "../data/growth";

// REPORTING CONFIGURATION

const currentYear = 2027;

const history = [...revenueHistory].sort(
  (a, b) => a.year - b.year
);

const first = history[0];

const latest =
  history
    .filter((record) => record.year < currentYear)
    .at(-1) ?? first;

const latestRevenue = getTotalRevenue(latest);

const target = growthConfig.revenueTarget;

const chartTooltip = {
  backgroundColor: "#191919",
  border: "none",
  borderRadius: "8px",
  color: "#ffffff",
  fontSize: "12px",
};

// METRIC CARD

function Metric({
  label,
  value,
  subtitle,
}: {
  label: string;
  value: string;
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

// MAIN PAGE

export default function GrowthPage() {

  const [selectedYear, setSelectedYear] =
    useState(currentYear);

  const [targetYear, setTargetYear] =
    useState(growthConfig.targetYear);

  const [selectedUnit, setSelectedUnit] =
    useState("All");

  const selected =
    history.find(
      (record) => record.year === selectedYear
    ) ?? latest;

  const previous = history.find(
    (record) => record.year === selectedYear - 1
  );

  const isCurrentYear =
    selectedYear === currentYear;

  const selectedRevenue =
    getTotalRevenue(selected);

  const annualGrowth =
    previous && !isCurrentYear
      ? calculateGrowth(
          selectedRevenue,
          getTotalRevenue(previous)
        )
      : null;

  const totalGrowth = calculateGrowth(
    latestRevenue,
    getTotalRevenue(first)
  );

  const yearsRemaining = Math.max(
    1,
    targetYear - latest.year
  );

  const requiredCAGR =
    latestRevenue > 0
      ? (
          Math.pow(
            target / latestRevenue,
            1 / yearsRemaining
          ) - 1
        ) * 100
      : 0;

  const progress =
    (selectedRevenue / target) * 100;

  const revenueGap = Math.max(
    0,
    target - selectedRevenue
  );

  // ANNUAL TARGETS

  const annualTargets = Array.from(
    { length: yearsRemaining },
    (_, index) => ({
      year: latest.year + index + 1,
      revenue:
        latestRevenue *
        Math.pow(
          1 + requiredCAGR / 100,
          index + 1
        ),
    })
  );

  const currentAnnualTarget =
    annualTargets.find(
      (record) => record.year === currentYear
    )?.revenue ?? target;

  const annualTargetProgress =
    currentAnnualTarget > 0
      ? selectedRevenue /
        currentAnnualTarget * 100
      : 0;

  // HISTORICAL REVENUE CHART

  const historicalChart = history.map(
    (record) => ({
      ...record,
      total: getTotalRevenue(record),
      label:
        record.year === currentYear
          ? `${record.year} YTD`
          : String(record.year),
    })
  );

  // REVENUE ROADMAP

  const roadmap = [
    ...history
      .filter(
        (record) => record.year < currentYear
      )
      .map((record) => ({
        year: record.year,
        historical: getTotalRevenue(record),
        projected: null as number | null,
        ytd: null as number | null,
      })),

    ...annualTargets.map((record) => ({
      year: record.year,
      historical: null as number | null,
      projected: record.revenue,
      ytd:
        record.year === currentYear
          ? getTotalRevenue(
              history.find(
                (item) =>
                  item.year === currentYear
              ) ?? latest
            )
          : null,
    })),
  ];

  // BUSINESS UNIT STATISTICS

  const unitStatistics = businessUnits.map(
    (unit) => ({
      ...unit,

      revenue: selected[unit.key],

      growth:
        previous && !isCurrentYear
          ? calculateGrowth(
              selected[unit.key],
              previous[unit.key]
            )
          : null,

      share:
        selectedRevenue > 0
          ? selected[unit.key] /
            selectedRevenue * 100
          : 0,
    })
  );

  const visibleUnits = businessUnits.filter(
    (unit) =>
      selectedUnit === "All" ||
      selectedUnit === unit.key
  );

  const initiatives = [
    {
      name: "Aberdeen Market Strength",
      description:
        "Maintain established client relationships, strengthen regional market presence and support continued growth.",
    },
    {
      name: "Sioux Falls Expansion",
      description:
        "Increase regional market share and develop new client and development relationships.",
    },
    {
      name: "Norfolk Expansion",
      description:
        "Strengthen Nebraska operations and expand regional market penetration.",
    },
    {
      name: "Huff Design",
      description:
        "Generate architectural revenue and originate new construction opportunities through early project involvement.",
    },
    {
      name: "Huff Concrete",
      description:
        "Expand external concrete revenue and self-performed construction capabilities.",
    },
    {
      name: "Huff Steel",
      description:
        "Expand steel building sales, installation and regional market presence.",
    },
    {
      name: "Development Opportunities",
      description:
        "Evaluate internally originated real estate and development opportunities.",
    },
    {
      name: "Strategic Client Development",
      description:
        "Establish new recurring client relationships and increase opportunities for negotiated work.",
    },
    {
      name: "Regional Market Expansion",
      description:
        "Evaluate emerging geographic markets and opportunities for strategic expansion.",
    },
  ];

  return (
    <div className="space-y-8">

      {/* PAGE HEADER */}

      <div className="flex flex-wrap items-end justify-between gap-5">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#792b40]">
            Forward100 / Corporate Performance
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            Strategic Growth
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-500">
            Historical financial performance,
            regional growth and progress toward
            our long-term annual revenue objective.
          </p>

        </div>

        {/* YEAR NAVIGATION */}

        <div>

          <label className="mb-2 block text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            Reporting Year
          </label>

          <div className="flex items-center gap-2">

            <button
              aria-label="Previous reporting year"
              onClick={() =>
                setSelectedYear((year) => year - 1)
              }
              disabled={
                selectedYear <= first.year
              }
              className="rounded-md border border-neutral-200 bg-white px-4 py-3 text-sm transition-colors hover:border-[#792b40] disabled:cursor-not-allowed disabled:opacity-30"
            >
              ←
            </button>

            <select
              value={selectedYear}
              onChange={(e) =>
                setSelectedYear(
                  Number(e.target.value)
                )
              }
              className="min-w-[120px] rounded-md border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold outline-none focus:border-[#792b40]"
            >

              {[...history]
                .reverse()
                .map((record) => (

                  <option
                    key={record.year}
                    value={record.year}
                  >
                    {record.year}
                  </option>

                ))}

            </select>

            <button
              aria-label="Next reporting year"
              onClick={() =>
                setSelectedYear((year) => year + 1)
              }
              disabled={
                selectedYear >= currentYear
              }
              className="rounded-md border border-neutral-200 bg-white px-4 py-3 text-sm transition-colors hover:border-[#792b40] disabled:cursor-not-allowed disabled:opacity-30"
            >
              →
            </button>

          </div>

          <div className="mt-2 text-right">

            <button
              onClick={() =>
                setSelectedYear(currentYear)
              }
              className="text-[10px] font-semibold text-[#792b40] hover:underline"
            >
              Return to Current Year
            </button>

          </div>

        </div>

      </div>

     {/* FINANCIAL DATA WATERMARK */}

{!growthConfig.dataVerified && (
  <div
    className="pointer-events-none fixed inset-0 z-50 flex select-none items-center justify-center overflow-hidden md:pl-[270px]"
    role="note"
    aria-label="Preliminary financial data. All figures are illustrative placeholders and do not represent verified company financial results."
  >
    <div className="-rotate-[25deg] text-center text-[#792b40] opacity-[0.18]">

      <p className="whitespace-nowrap text-[10vw] font-black uppercase leading-none tracking-tight md:text-[7vw]">
        Preliminary
      </p>

      <p className="mt-4 whitespace-nowrap text-[3vw] font-bold uppercase tracking-[0.2em] md:text-[1.8vw]">
        Illustrative Data Only
      </p>

      <p className="mt-3 text-xs font-semibold uppercase tracking-widest md:text-sm">
        Not Actual Financial Results
      </p>

    </div>
  </div>
)}

      {/* FORWARD100 HERO */}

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

          <div className="flex flex-wrap items-start justify-between gap-5">

            <div>

              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c47b90]">
                The Road to $100 Million
              </p>

              <h2 className="mt-5 text-4xl font-semibold tracking-tight md:text-6xl">
                {formatDollars(target)}
              </h2>

              <p className="mt-3 text-sm text-neutral-400">
                Long-Term Annual Revenue Objective
              </p>

            </div>

            <div>

            </div>

          </div>

          <div className="mt-10 flex items-end justify-between gap-5">

            <div>

              <p className="text-xs text-neutral-400">
                {selectedYear}{" "}
                {isCurrentYear
                  ? "Year-to-Date Revenue"
                  : "Annual Revenue"}
              </p>

              <p className="mt-3 text-3xl font-semibold">
                {formatDollars(selectedRevenue)}
              </p>

            </div>

            <p className="text-3xl font-semibold text-[#c47b90]">
              {progress.toFixed(1)}%
            </p>

          </div>

          <div className="mt-5 h-3 overflow-hidden rounded-full bg-white/10">

            <div
              className="h-full rounded-full bg-[#c47b90] transition-all duration-500"
             style={{
  width: `${Math.max(
    0,
    Math.min(100, progress)
  ).toFixed(2)}%`,
}}
            />

          </div>

          <div className="mt-5 flex flex-wrap justify-between gap-4 text-xs text-neutral-400">

            <span>
              {formatMillions(revenueGap)} remaining
              to annual revenue objective
            </span>

            <span>
              Target Year: {targetYear}
            </span>

          </div>

          {isCurrentYear && (

            <div className="mt-8 grid gap-5 border-t border-white/10 pt-6 sm:grid-cols-3">

              <div>

                <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                  {currentYear} Annual Target
                </p>

                <p className="mt-3 text-xl font-semibold">
                  {formatMillions(
                    currentAnnualTarget
                  )}
                </p>

              </div>

              <div>

                <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                  Annual Target Progress
                </p>

                <p className="mt-3 text-xl font-semibold text-[#c47b90]">
                  {annualTargetProgress.toFixed(1)}%
                </p>

              </div>

              <div>

                <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                  Prior Full-Year Revenue
                </p>

                <p className="mt-3 text-xl font-semibold">
                  {formatMillions(latestRevenue)}
                </p>

              </div>

            </div>

          )}

        </div>

      </section>

      {/* KEY PERFORMANCE METRICS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <Metric
          label={`${selectedYear} ${
            isCurrentYear
              ? "YTD Revenue"
              : "Annual Revenue"
          }`}
          value={formatMillions(selectedRevenue)}
          subtitle="Illustrative consolidated revenue"
        />

        <Metric
          label={
            isCurrentYear
              ? "Annual Target Progress"
              : "Year-over-Year Growth"
          }
          value={
            isCurrentYear
              ? `${annualTargetProgress.toFixed(1)}%`
              : formatGrowth(annualGrowth)
          }
          subtitle={
            isCurrentYear
              ? `Of ${formatMillions(
                  currentAnnualTarget
                )} annual target`
              : `Compared with ${selectedYear - 1}`
          }
        />

        <Metric
          label={`Growth Since ${first.year}`}
          value={formatGrowth(totalGrowth)}
          subtitle={`Completed years through ${latest.year}`}
        />

        <Metric
          label="Required Annual Growth"
          value={`${requiredCAGR.toFixed(1)}%`}
          subtitle={`Compounded through ${targetYear}`}
        />

      </div>

      {/* REVENUE ROADMAP */}

      <section className="rounded-xl border border-neutral-200 bg-white">

        <div className="border-b border-neutral-100 p-6">

          <h2 className="text-lg font-semibold">
            Historical Revenue & Growth Targets
          </h2>

          <p className="mt-2 text-xs leading-5 text-neutral-400">
            Historical annual revenue beginning in
            2020, current year-to-date revenue and
            the required future annual revenue
            trajectory.
          </p>

        </div>

        <div className="h-[380px] p-4 md:p-6">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <BarChart data={roadmap}>

              <CartesianGrid
                vertical={false}
                stroke="#eeeeee"
              />

              <XAxis
                dataKey="year"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tickFormatter={(value) =>
                  `$${value / 1000000}M`
                }
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={chartTooltip}
                labelStyle={{ color: "#ffffff" }}
                itemStyle={{ color: "#ffffff" }}
                formatter={(value) =>
                  formatDollars(Number(value ?? 0))
                }
              />

              <Legend />

              <ReferenceLine
                y={target}
                stroke="#792b40"
                strokeDasharray="5 5"
              />

              <Bar
                dataKey="historical"
                name="Illustrative History"
                fill="#292929"
                radius={[4, 4, 0, 0]}
                maxBarSize={45}
              />

              <Bar
                dataKey="projected"
                name="Annual Revenue Target"
                fill="#c9a0ad"
                radius={[4, 4, 0, 0]}
                maxBarSize={45}
              />

              <Bar
                dataKey="ytd"
                name="Current YTD Revenue"
                fill="#792b40"
                radius={[4, 4, 0, 0]}
                maxBarSize={45}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        <div className="border-t border-neutral-100 px-6 py-4">

          <p className="text-[11px] leading-5 text-neutral-400">
            Future annual targets are calculated from
            the last completed financial year.
            Current year-to-date revenue is displayed
            separately and is not treated as a
            completed annual revenue figure.
          </p>

        </div>

      </section>

      {/* REGIONAL OFFICE PERFORMANCE */}

      <section className="space-y-4">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#792b40]">
            {selectedYear} Reporting Period
          </p>

          <h2 className="mt-2 text-xl font-semibold">
            Regional Office Performance
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            {isCurrentYear
              ? "Year-to-date"
              : "Annual"}{" "}
            revenue and financial performance
            by regional office.
          </p>

        </div>

        <div className="grid gap-4 xl:grid-cols-3">

          {unitStatistics
            .filter(
              (unit) =>
                unit.category === "Regional Office"
            )
            .map((unit) => (

              <div
                key={unit.key}
                className="rounded-xl bg-[#191919] p-6 text-white"
              >

                <div className="flex items-center justify-between gap-3">

                  <p className="text-[10px] uppercase tracking-wider text-[#c47b90]">
                    Regional Office
                  </p>

                  <span className="rounded-full bg-white/10 px-3 py-1 text-[10px] text-neutral-400">
                    {selectedYear}
                  </span>

                </div>

                <h3 className="mt-4 text-2xl font-semibold">
                  {unit.name}
                </h3>

                <p className="mt-7 text-xs text-neutral-400">
                  {isCurrentYear
                    ? "Year-to-Date Revenue"
                    : "Annual Revenue"}
                </p>

                <p className="mt-2 text-3xl font-semibold">
                  {formatMillions(unit.revenue)}
                </p>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10">

                  <div
                    className="h-full rounded-full bg-[#c47b90] transition-all"
                    style={{
                    width: `${unit.share.toFixed(2)}%`,
                    }}
                  />

                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">

                  <div>

                    <p className="text-[10px] text-neutral-400">
                      {isCurrentYear
                        ? "Reporting Period"
                        : "Annual Growth"}
                    </p>

                    <p className="mt-2 text-lg font-semibold">
                      {isCurrentYear
                        ? "YTD"
                        : formatGrowth(unit.growth)}
                    </p>

                  </div>

                  <div>

                    <p className="text-[10px] text-neutral-400">
                      Revenue Share
                    </p>

                    <p className="mt-2 text-lg font-semibold">
                      {unit.share.toFixed(1)}%
                    </p>

                  </div>

                </div>

              </div>

            ))}

        </div>

      </section>

      {/* AFFILIATED BUSINESS PERFORMANCE */}

      <section className="space-y-4">

        <div>

          <h2 className="text-xl font-semibold">
            Affiliated Business Performance
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            {selectedYear}{" "}
            {isCurrentYear
              ? "year-to-date"
              : "annual"}{" "}
            financial performance across the
            affiliated Huff businesses.
          </p>

        </div>

        <div className="grid gap-4 xl:grid-cols-3">

          {unitStatistics
            .filter(
              (unit) =>
                unit.category === "Affiliated Business"
            )
            .map((unit) => (

              <div
                key={unit.key}
                className="rounded-xl border border-neutral-200 bg-white p-6"
              >

                <div className="flex items-center justify-between">

                  <div
                    className="h-1 w-10 rounded-full"
                    style={{
                      backgroundColor: unit.color,
                    }}
                  />

                  <span className="text-[10px] text-neutral-400">
                    {selectedYear}
                  </span>

                </div>

                <h3 className="mt-5 text-xl font-semibold">
                  {unit.name}
                </h3>

                <p className="mt-6 text-xs text-neutral-400">
                  {isCurrentYear
                    ? "Year-to-Date Revenue"
                    : "Annual Revenue"}
                </p>

                <p className="mt-2 text-3xl font-semibold">
                  {formatMillions(unit.revenue)}
                </p>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-neutral-100">

                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${unit.share}%`,
                      backgroundColor: unit.color,
                    }}
                  />

                </div>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-neutral-100 pt-5">

                  <div>

                    <p className="text-[10px] text-neutral-400">
                      {isCurrentYear
                        ? "Reporting Period"
                        : "Annual Growth"}
                    </p>

                    <p className="mt-2 text-lg font-semibold">
                      {isCurrentYear
                        ? "YTD"
                        : formatGrowth(unit.growth)}
                    </p>

                  </div>

                  <div>

                    <p className="text-[10px] text-neutral-400">
                      Revenue Share
                    </p>

                    <p className="mt-2 text-lg font-semibold">
                      {unit.share.toFixed(1)}%
                    </p>

                  </div>

                </div>

              </div>

            ))}

        </div>

      </section>

      {/* BUSINESS UNIT REVENUE HISTORY */}

      <section className="rounded-xl border border-neutral-200 bg-white">

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 p-6">

          <div>

            <h2 className="text-lg font-semibold">
              Business Unit Revenue History
            </h2>

            <p className="mt-2 text-xs text-neutral-400">
              Compare completed annual revenue
              across offices and affiliated businesses.
            </p>

          </div>

          <select
            value={selectedUnit}
            onChange={(e) =>
              setSelectedUnit(e.target.value)
            }
            className="rounded-md border border-neutral-200 bg-white px-4 py-3 text-xs"
          >

            <option value="All">
              All Business Units
            </option>

            {businessUnits.map((unit) => (

              <option
                key={unit.key}
                value={unit.key}
              >
                {unit.name}
              </option>

            ))}

          </select>

        </div>

        <div className="h-[380px] p-4 md:p-6">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <LineChart
              data={historicalChart.filter(
                (record) =>
                  record.year < currentYear
              )}
            >

              <CartesianGrid
                vertical={false}
                stroke="#eeeeee"
              />

              <XAxis
                dataKey="year"
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tickFormatter={(value) =>
                  `$${value / 1000000}M`
                }
                tick={{ fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                contentStyle={chartTooltip}
                labelStyle={{ color: "#ffffff" }}
                itemStyle={{ color: "#ffffff" }}
                formatter={(value) =>
                  formatDollars(Number(value ?? 0))
                }
              />

              <Legend />

              {visibleUnits.map((unit) => (

                <Line
                  key={unit.key}
                  type="monotone"
                  dataKey={unit.key}
                  name={unit.name}
                  stroke={unit.color}
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />

              ))}

            </LineChart>

          </ResponsiveContainer>

        </div>

        <div className="border-t border-neutral-100 px-6 py-4">

          <p className="text-[11px] leading-5 text-neutral-400">
            Current year-to-date figures are excluded
            from this annual comparison to avoid
            presenting partial-year revenue as an
            annual decline.
          </p>

        </div>

      </section>

      {/* HISTORICAL FINANCIAL TABLE */}

      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

        <div className="border-b border-neutral-100 p-6">

          <h2 className="text-lg font-semibold">
            Annual Financial History
          </h2>

          <p className="mt-2 text-xs leading-5 text-neutral-400">
            Revenue by office and affiliated business
            beginning in 2020. Select any year to
            update the reporting dashboard.
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left">

            <thead className="bg-neutral-50">

              <tr>

                <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-neutral-500">
                  Year
                </th>

                {businessUnits.map((unit) => (

                  <th
                    key={unit.key}
                    className="px-5 py-4 text-right text-[10px] uppercase tracking-wider text-neutral-500"
                  >
                    {unit.name}
                  </th>

                ))}

                <th className="px-5 py-4 text-right text-[10px] uppercase tracking-wider text-neutral-500">
                  Total
                </th>

                <th className="px-5 py-4 text-right text-[10px] uppercase tracking-wider text-neutral-500">
                  Growth
                </th>

              </tr>

            </thead>

            <tbody className="divide-y divide-neutral-100">

              {[...history]
                .reverse()
                .map((record) => {

                  const total =
                    getTotalRevenue(record);

                  const previousRecord =
                    history.find(
                      (item) =>
                        item.year === record.year - 1
                    );

                  const growth =
                    previousRecord &&
                    record.year !== currentYear
                      ? calculateGrowth(
                          total,
                          getTotalRevenue(
                            previousRecord
                          )
                        )
                      : null;

                  return (

                    <tr
                      key={record.year}
                      className={`transition-colors ${
                        selectedYear === record.year
                          ? "bg-[#792b40]/5"
                          : "hover:bg-neutral-50"
                      }`}
                    >

                      <td className="px-5 py-4">

                        <button
                          onClick={() => {

                            setSelectedYear(
                              record.year
                            );

                            window.scrollTo({
                              top: 0,
                              behavior: "smooth",
                            });

                          }}
                          className={`text-sm font-semibold hover:underline ${
                            selectedYear === record.year
                              ? "text-[#792b40]"
                              : "text-neutral-800"
                          }`}
                        >
                          {record.year}
                        </button>

                        {record.year === currentYear && (

                          <span className="ml-2 text-[9px] font-semibold text-[#792b40]">
                            YTD
                          </span>

                        )}

                      </td>

                      {businessUnits.map((unit) => (

                        <td
                          key={unit.key}
                          className="px-5 py-4 text-right text-xs text-neutral-600"
                        >

                          {record[unit.key] === 0
                            ? "—"
                            : formatMillions(
                                record[unit.key]
                              )}

                        </td>

                      ))}

                      <td className="px-5 py-4 text-right text-sm font-semibold">
                        {formatMillions(total)}
                      </td>

                      <td
                        className={`px-5 py-4 text-right text-xs font-semibold ${
                          growth === null
                            ? "text-neutral-400"
                            : growth < 0
                              ? "text-red-600"
                              : "text-emerald-700"
                        }`}
                      >

                        {record.year === currentYear
                          ? "YTD"
                          : formatGrowth(growth)}

                      </td>

                    </tr>

                  );

                })}

            </tbody>

          </table>

        </div>

        <div className="border-t border-neutral-100 p-5">

          <p className="text-[11px] leading-6 text-neutral-400">
            All figures are illustrative placeholders.
            Revenue totals assume external revenue
            only. Intercompany transactions must
            be eliminated when preparing actual
            consolidated financial statements.
            A dash indicates zero revenue in the
            placeholder dataset.
          </p>

        </div>

      </section>

      {/* FORWARD REVENUE TARGETS */}

      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">

        <div className="border-b border-neutral-100 p-6">

          <h2 className="text-lg font-semibold">
            Forward Revenue Targets
          </h2>

          <p className="mt-2 text-xs text-neutral-400">
            Required annual revenue trajectory to
            reach $100 million by {targetYear}.
          </p>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left">

            <thead className="bg-neutral-50">

              <tr>

                {[
                  "Year",
                  "Revenue Target",
                  "Required Increase",
                  "Forward100 Objective",
                ].map((label) => (

                  <th
                    key={label}
                    className="px-6 py-4 text-[10px] uppercase tracking-wider text-neutral-500"
                  >
                    {label}
                  </th>

                ))}

              </tr>

            </thead>

            <tbody className="divide-y divide-neutral-100">

              {annualTargets.map(
                (record, index) => {

                  const previousTarget =
                    index === 0
                      ? latestRevenue
                      : annualTargets[index - 1]
                          .revenue;

                  return (

                    <tr
                      key={record.year}
                      className={
                        record.year === currentYear
                          ? "bg-[#792b40]/5"
                          : ""
                      }
                    >

                      <td className="px-6 py-4 text-sm font-semibold">
                        {record.year}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold">
                        {formatMillions(
                          record.revenue
                        )}
                      </td>

                      <td className="px-6 py-4 text-xs text-neutral-500">
                        {formatMillions(
                          record.revenue -
                          previousTarget
                        )}
                      </td>

                      <td className="px-6 py-4">

                        <div className="flex items-center gap-3">

                          <div className="h-2 w-24 overflow-hidden rounded-full bg-neutral-100">

                            <div
                              className="h-full rounded-full bg-[#792b40]"
                              style={{
  width: `${Math.min(
    100,
    (record.revenue / target) * 100
  ).toFixed(2)}%`,
}}
                            />

                          </div>

                          <span className="text-xs font-semibold">
                            {(
                              record.revenue /
                              target * 100
                            ).toFixed(1)}%
                          </span>

                        </div>

                      </td>

                    </tr>

                  );

                }
              )}

            </tbody>

          </table>

        </div>

      </section>

      {/* STRATEGIC GROWTH INITIATIVES */}

      <section className="space-y-4">

        <div>

          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#792b40]">
            Corporate Strategy
          </p>

          <h2 className="mt-2 text-xl font-semibold">
            Strategic Growth Initiatives
          </h2>

          <p className="mt-2 text-sm text-neutral-500">
            Proposed long-term business development
            and corporate growth objectives.
          </p>

        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">

          {initiatives.map((initiative) => (

            <div
              key={initiative.name}
              className="rounded-xl border border-neutral-200 bg-white p-6"
            >

              <div className="mb-5 h-1 w-8 rounded-full bg-[#792b40]" />

              <h3 className="text-base font-semibold">
                {initiative.name}
              </h3>

              <p className="mt-4 text-sm leading-6 text-neutral-500">
                {initiative.description}
              </p>

              <div className="mt-6 border-t border-neutral-100 pt-4">

                <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                  Strategic Objective
                </p>

                <p className="mt-2 text-xs text-neutral-500">
                  Performance targets to be established
                </p>

              </div>

            </div>

          ))}

        </div>

      </section>

      {/* FUTURE AI GROWTH INTELLIGENCE */}

      <section className="rounded-xl bg-[#191f26] p-7 text-white">

        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#c47b90]">
          Forward100 Intelligence
        </p>

        <h2 className="mt-4 text-2xl font-semibold">
          Strategic Growth Intelligence
        </h2>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-neutral-400">
          Future AI research will evaluate regional
          expansion opportunities, emerging
          construction markets, competitive
          positioning and potential growth initiatives
          aligned with the Forward100 annual
          revenue objective.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

          {[
            "Regional Expansion",
            "Emerging Markets",
            "Competitive Positioning",
            "Strategic Partnerships",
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

      {/* FOOTER NOTE */}

      <div className="border-t border-neutral-200 pt-5">

        <p className="text-[10px] leading-5 text-neutral-400">
          Forward100 — Internal Strategic Planning.
          Financial information is preliminary and
          subject to verification. Revenue targets
          are planning assumptions and do not
          constitute confirmed financial forecasts.
        </p>

      </div>

    </div>
  );
}

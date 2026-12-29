
const metrics = [
  {
    label: "Open Pipeline",
    value: "$0",
    description: "Total estimated opportunity value",
  },
  {
    label: "Weighted Pipeline",
    value: "$0",
    description: "Value × assessed win probability",
  },
  {
    label: "Priority Pursuits",
    value: "0",
    description: "Opportunities scoring 75 or above",
  },
  {
    label: "Follow-ups Due",
    value: "0",
    description: "Upcoming leadership actions",
  },
];

const offices = [
  { name: "Sioux Falls", region: "South Dakota" },
  { name: "Aberdeen", region: "South Dakota" },
  { name: "Norfolk", region: "Nebraska" },
  { name: "Strategic Markets", region: "Regional Expansion" },
];

const reviewItems = [
  {
    name: "Review changes",
    description: "New and updated opportunities",
  },
  {
    name: "Upcoming follow-ups",
    description: "Assigned actions and deadlines",
  },
  {
    name: "Prioritize pursuits",
    description: "Strategic fit and early influence",
  },
];

const outcomes = [
  { name: "Awarded", color: "bg-emerald-600" },
  { name: "Unsuccessful", color: "bg-red-500" },
  { name: "Disregarded", color: "bg-neutral-400" },
  { name: "On Hold", color: "bg-amber-500" },
];

export default function Forward100Overview() {
  return (
    <div className="space-y-8">
      {/* PAGE HEADING */}
      <section className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#792b40]">
            2027 / Strategic Growth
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
                <p className="text-xs text-neutral-500">
                  Current Revenue
                </p>
                <p className="mt-2 text-2xl font-medium">—</p>
              </div>

              <div>
                <p className="text-xs text-neutral-500">
                  Remaining to Goal
                </p>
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
            <h2 className="text-lg font-semibold">
              Market Coverage
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Open pipeline by regional office
            </p>
          </div>

          <div className="space-y-7 p-6">
            {offices.map((office) => (
              <div key={office.name}>
                <div className="flex justify-between">
                  <div>
                    <p className="text-sm font-semibold">
                      {office.name}
                    </p>
                    <p className="mt-1 text-xs text-neutral-400">
                      {office.region}
                    </p>
                  </div>

                  <p className="text-sm font-semibold">$0</p>
                </div>

                <div className="mt-3 h-2 rounded-full bg-neutral-100" />

                <p className="mt-2 text-xs text-neutral-400">
                  0 opportunities · $0 weighted
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white">
          <div className="border-b border-neutral-100 p-6">
            <h2 className="text-lg font-semibold">
              Leadership Review
            </h2>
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
                  <p className="text-sm font-semibold">
                    {item.name}
                  </p>
                  <p className="mt-2 text-xs text-neutral-400">
                    {item.description}
                  </p>
                </div>

                <span className="text-2xl font-semibold text-[#792b40]">
                  0
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-neutral-100 p-6">
            <p className="text-xs text-neutral-400">
              Last leadership review
            </p>
            <p className="mt-2 text-sm font-medium">
              Not yet reviewed
            </p>
          </div>
        </div>
      </section>

      {/* REGIONAL MAP PLACEHOLDER */}
      <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-100 p-6">
          <h2 className="text-lg font-semibold">
            Regional Opportunity Network
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Geographic intelligence across our regional markets
          </p>
        </div>

        <div className="relative flex min-h-[350px] flex-col items-center justify-center overflow-hidden bg-[#191f26] p-8 text-center text-white">
          <div
            className="absolute inset-0 opacity-10"
            style={{
              backgroundImage:
                "linear-gradient(#ffffff30 1px, transparent 1px), linear-gradient(90deg, #ffffff30 1px, transparent 1px)",
              backgroundSize: "35px 35px",
            }}
          />

          <div className="relative">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#c47b90]">
              Forward100 Intelligence
            </p>

            <h3 className="mt-4 text-2xl font-medium">
              Connected Regional Markets
            </h3>

            <p className="mt-3 text-xs text-neutral-400">
              Aberdeen · Sioux Falls · Norfolk
            </p>

            <p className="mt-8 text-xs text-neutral-500">
              Interactive geographic map coming in the next phase.
            </p>
          </div>
        </div>
      </section>

      {/* PURSUIT PERFORMANCE */}
      <section className="rounded-xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-100 p-6">
          <h2 className="text-lg font-semibold">
            Pursuit Performance
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            2027 opportunity outcomes
          </p>
        </div>

        <div className="grid gap-5 p-6 sm:grid-cols-2 xl:grid-cols-4">
          {outcomes.map((outcome) => (
            <div
              key={outcome.name}
              className="rounded-lg border border-neutral-100 p-5"
            >
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${outcome.color}`}
                />
                <p className="text-xs text-neutral-500">
                  {outcome.name}
                </p>
              </div>

              <p className="mt-4 text-3xl font-semibold">0</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRIORITY OPPORTUNITIES */}
      <section className="rounded-xl border border-neutral-200 bg-white">
        <div className="border-b border-neutral-100 p-6">
          <h2 className="text-lg font-semibold">
            Priority Opportunities
          </h2>

          <p className="mt-1 text-xs text-neutral-500">
            Ranked by strategic fit, probability, delivery,
            early influence and geography.
          </p>
        </div>

        <div className="px-6 py-14 text-center">
          <p className="text-3xl text-neutral-300">◎</p>
          <p className="mt-4 text-sm font-medium">
            No opportunities recorded
          </p>
          <p className="mt-2 text-xs text-neutral-400">
            Opportunity records will appear once the database
            is connected.
          </p>
        </div>
      </section>
    </div>
  );
}

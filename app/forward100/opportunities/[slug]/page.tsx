
import Link from "next/link";
import { notFound } from "next/navigation";
import { opportunities } from "../../data/opportunities";
import {
  formatCurrency,
  getPriorityScore,
  getPriorityLevel,
  getWeightedValue,
} from "../../types/opportunity";

type Props = {
  params: Promise<{ slug: string }>;
};

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
      <div className="border-b border-neutral-100 px-6 py-5">
        <h2 className="text-lg font-semibold">{title}</h2>

        {subtitle && (
          <p className="mt-1 text-xs text-neutral-400">
            {subtitle}
          </p>
        )}
      </div>

      <div className="p-6">{children}</div>
    </section>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) {
  return (
    <div className="flex justify-between gap-5 border-b border-neutral-100 py-3 last:border-0">
      <span className="text-xs text-neutral-500">
        {label}
      </span>

      <span className="text-right text-xs font-medium">
        {value === null || value === ""
          ? "Undetermined"
          : value}
      </span>
    </div>
  );
}

export default async function OpportunityProfile({
  params,
}: Props) {
  const { slug } = await params;

  const project = opportunities.find(
    (p) => p.slug === slug
  );

  if (!project) {
    notFound();
  }

  const score = getPriorityScore(project);
  const priority = getPriorityLevel(score);

  const scoring = [
    {
      label: "Strategic Fit",
      weight: 45,
      value: project.priorityAssessment.strategicFit,
    },
    {
      label: "Win Probability Assessment",
      weight: 25,
      value: project.priorityAssessment.probability,
    },
    {
      label: "Preferred Delivery",
      weight: 15,
      value: project.priorityAssessment.preferredDelivery,
    },
    {
      label: "Early Influence",
      weight: 8,
      value: project.priorityAssessment.earlyInfluence,
    },
    {
      label: "Sioux Falls Focus",
      weight: 7,
      value: project.priorityAssessment.siouxFallsFocus,
    },
  ];

  return (
    <div className="space-y-7">

      {/* BREADCRUMBS */}

      <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-400">
        <Link
          href="/forward100"
          className="hover:text-[#792b40]"
        >
          Forward100
        </Link>

        <span>/</span>

        <Link
          href="/forward100/opportunities"
          className="hover:text-[#792b40]"
        >
          Opportunities
        </Link>

        <span>/</span>

        <span>{project.year}</span>

        <span>/</span>

        <span className="text-neutral-700">
          {project.name}
        </span>
      </div>

      {/* PROJECT HEADER */}

      <section className="relative overflow-hidden rounded-xl bg-[#191919] p-7 text-white md:p-10">

        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative">

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#c47b90]">
              {project.id}
            </span>

            <span className="rounded-full bg-white/10 px-3 py-1 text-[10px]">
              {project.status}
            </span>

            <span className="rounded-full bg-white/10 px-3 py-1 text-[10px]">
              {project.verificationStatus}
            </span>
          </div>

          <h1 className="mt-6 max-w-4xl text-3xl font-semibold tracking-tight md:text-5xl">
            {project.name}
          </h1>

          <p className="mt-4 text-sm text-neutral-400">
            {project.city}, {project.state}
            {" · "}
            {project.market}
            {" · "}
            {project.office} Office
          </p>

          <div className="mt-10 grid gap-6 border-t border-white/10 pt-7 sm:grid-cols-2 xl:grid-cols-4">

            <div>
              <p className="text-xs text-neutral-400">
                Estimated Project Value
              </p>

              <p className="mt-3 text-3xl font-semibold">
                {formatCurrency(project.estimatedValue)}
              </p>
            </div>

            <div>
              <p className="text-xs text-neutral-400">
                Weighted Value
              </p>

              <p className="mt-3 text-3xl font-semibold">
                {formatCurrency(getWeightedValue(project))}
              </p>
            </div>

            <div>
              <p className="text-xs text-neutral-400">
                Priority Score
              </p>

              <p className="mt-3 text-3xl font-semibold">
                {score}
                <span className="text-sm text-neutral-500">
                  /100
                </span>
              </p>
            </div>

            <div>
              <p className="text-xs text-neutral-400">
                Strategic Priority
              </p>

              <p className="mt-3 text-3xl font-semibold text-[#c47b90]">
                {priority}
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* PROJECT NAVIGATION */}

      <div className="flex flex-wrap gap-2 rounded-lg border border-neutral-200 bg-white p-2">

        {[
          ["Overview", "#overview"],
          ["Intelligence", "#intelligence"],
          ["Relationships", "#relationships"],
          ["Strategy", "#strategy"],
          ["Follow-ups", "#followups"],
          ["Sources", "#sources"],
          ["Activity", "#activity"],
        ].map(([label, href]) => (
          <a
            key={label}
            href={href}
            className="rounded-md px-4 py-2.5 text-xs font-medium text-neutral-500 hover:bg-neutral-100 hover:text-[#792b40]"
          >
            {label}
          </a>
        ))}

      </div>

      {/* MAIN CONTENT */}

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_340px]">

        <div className="min-w-0 space-y-7">

          {/* OVERVIEW */}

          <div id="overview" className="scroll-mt-8">

            <Section
              title="Project Overview"
              subtitle="Scope and opportunity information"
            >

              <p className="text-sm leading-7 text-neutral-600">
                {project.description ||
                  "Project description pending further research."}
              </p>

              <div className="mt-6 grid gap-x-8 md:grid-cols-2">

                <div>
                  <Detail label="Client" value={project.client} />
                  <Detail label="Market Sector" value={project.market} />
                  <Detail label="Project Stage" value={project.stage} />
                  <Detail label="Delivery Method" value={project.deliveryMethod} />
                </div>

                <div>
                  <Detail label="Architect" value={project.architect} />
                  <Detail label="Developer" value={project.developer} />
                  <Detail
                    label="Square Footage"
                    value={
                      project.squareFootage === null
                        ? null
                        : `${project.squareFootage.toLocaleString()} SF`
                    }
                  />
                  <Detail label="Assigned Executive" value={project.assignedTo} />
                </div>

              </div>

              <div className="mt-6 border-t border-neutral-100 pt-5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                  Applicable Huff Businesses
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {project.divisions.map((division) => (
                    <span
                      key={division}
                      className="rounded-md bg-[#792b40]/10 px-3 py-2 text-xs font-medium text-[#792b40]"
                    >
                      Huff {division}
                    </span>
                  ))}
                </div>
              </div>

            </Section>
          </div>

          {/* AI INTELLIGENCE */}

          <div id="intelligence" className="scroll-mt-8">

            <Section
              title="AI Project Intelligence"
              subtitle="Continuously updated market research"
            >

              <div className="rounded-lg bg-[#191f26] p-6 text-white">

                <p className="text-[10px] uppercase tracking-[0.25em] text-[#c47b90]">
                  Forward100 Intelligence
                </p>

                <p className="mt-4 text-sm leading-7 text-neutral-300">
                  {project.aiSummary ||
                    "Automated research has not yet been completed for this opportunity."}
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/10 pt-5">

                  <div>
                    <p className="text-xs text-neutral-500">
                      Last Research
                    </p>

                    <p className="mt-2 text-sm">
                      {project.lastResearched || "Pending"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-neutral-500">
                      AI Confidence
                    </p>

                    <p className="mt-2 text-sm">
                      {project.aiConfidence === null
                        ? "Pending"
                        : `${project.aiConfidence}%`}
                    </p>
                  </div>

                </div>
              </div>

              <div className="mt-5">

                <Detail
                  label="Discovery Method"
                  value={project.discoveredBy}
                />

                <Detail
                  label="Verification Status"
                  value={project.verificationStatus}
                />

                <Detail
                  label="Last Verified"
                  value={project.lastVerified}
                />

              </div>

              <button
                disabled
                className="mt-5 rounded-md border border-neutral-200 px-4 py-3 text-xs font-medium text-neutral-400 disabled:opacity-60"
              >
                Request Updated AI Research
              </button>

            </Section>
          </div>

          {/* STRATEGIC ASSESSMENT */}

          <div id="strategy" className="scroll-mt-8">

            <Section
              title="Strategic Assessment"
              subtitle="Weighted opportunity scoring"
            >

              <div className="space-y-6">

                {scoring.map((item) => (
                  <div key={item.label}>

                    <div className="flex justify-between gap-4">

                      <div>
                        <p className="text-sm font-medium">
                          {item.label}
                        </p>

                        <p className="mt-1 text-[10px] text-neutral-400">
                          {item.weight}% of total score
                        </p>
                      </div>

                      <p className="text-sm font-semibold">
                        {item.value}/100
                      </p>

                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-100">

                      <div
                        className="h-full rounded-full bg-[#792b40]"
                        style={{
                          width: `${Math.min(
                            100,
                            Math.max(0, item.value)
                          )}%`,
                        }}
                      />

                    </div>
                  </div>
                ))}

              </div>

              <div className="mt-8 border-t border-neutral-100 pt-6">

                <h3 className="text-sm font-semibold">
                  Strategic Rationale
                </h3>

                <p className="mt-3 text-sm leading-7 text-neutral-500">
                  {project.strategicRationale ||
                    "Strategic rationale pending executive review."}
                </p>

              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">

                <div className="rounded-lg border border-neutral-200 p-4">

                  <h3 className="text-sm font-semibold">
                    Potential Risks
                  </h3>

                  {project.risks.length ? (
                    project.risks.map((risk, index) => (
                      <p
                        key={index}
                        className="mt-3 text-xs text-neutral-500"
                      >
                        {risk}
                      </p>
                    ))
                  ) : (
                    <p className="mt-3 text-xs text-neutral-400">
                      No risks recorded.
                    </p>
                  )}

                </div>

                <div className="rounded-lg border border-neutral-200 p-4">

                  <h3 className="text-sm font-semibold">
                    Known Competitors
                  </h3>

                  {project.competitors.length ? (
                    project.competitors.map((competitor, index) => (
                      <p
                        key={index}
                        className="mt-3 text-xs text-neutral-500"
                      >
                        {competitor}
                      </p>
                    ))
                  ) : (
                    <p className="mt-3 text-xs text-neutral-400">
                      No competitors identified.
                    </p>
                  )}

                </div>
              </div>

            </Section>
          </div>

          {/* CLIENT RELATIONSHIPS */}

          <div id="relationships" className="scroll-mt-8">

            <Section
              title="Client Relationships"
              subtitle="Owners, developers and decision-makers"
            >

              {project.contacts.length === 0 ? (
                <div className="py-8 text-center">

                  <p className="text-sm text-neutral-500">
                    No contacts recorded
                  </p>

                  <p className="mt-2 text-xs text-neutral-400">
                    Contacts can be identified through research
                    or added by leadership.
                  </p>

                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">

                  {project.contacts.map((contact) => (
                    <div
                      key={contact.id}
                      className="rounded-lg border border-neutral-200 p-5"
                    >

                      <h3 className="text-sm font-semibold">
                        {contact.name}
                      </h3>

                      <p className="mt-1 text-xs text-neutral-500">
                        {contact.role}
                      </p>

                      <p className="mt-1 text-xs text-neutral-400">
                        {contact.organization}
                      </p>

                      <div className="mt-4 space-y-2 text-xs">

                        {contact.email && (
                          <a
                            href={`mailto:${contact.email}`}
                            className="block text-[#792b40]"
                          >
                            {contact.email}
                          </a>
                        )}

                        {contact.phone && (
                          <a
                            href={`tel:${contact.phone}`}
                            className="block"
                          >
                            {contact.phone}
                          </a>
                        )}

                      </div>
                    </div>
                  ))}

                </div>
              )}

            </Section>
          </div>

          {/* FOLLOW-UPS */}

          <div id="followups" className="scroll-mt-8">

            <Section
              title="Follow-ups & Actions"
              subtitle="Assigned responsibilities and deadlines"
            >

              {project.followUps.length === 0 ? (
                <p className="py-6 text-center text-sm text-neutral-400">
                  No follow-up actions assigned.
                </p>
              ) : (
                <div className="divide-y divide-neutral-100">

                  {project.followUps.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-4 py-4"
                    >

                      <div>
                        <p className="text-sm font-medium">
                          {item.description}
                        </p>

                        <p className="mt-2 text-xs text-neutral-400">
                          {item.assignedTo}
                          {" · Due "}
                          {item.dueDate}
                        </p>
                      </div>

                      <span className="text-xs text-neutral-500">
                        {item.completed
                          ? "Completed"
                          : "Pending"}
                      </span>

                    </div>
                  ))}

                </div>
              )}

            </Section>
          </div>

          {/* RESEARCH SOURCES */}

          <div id="sources" className="scroll-mt-8">

            <Section
              title="Research Sources"
              subtitle="Supporting evidence and public documentation"
            >

              {project.sources.length === 0 ? (
                <p className="py-6 text-center text-sm text-neutral-400">
                  No research sources attached.
                </p>
              ) : (
                <div className="space-y-4">

                  {project.sources.map((source) => (
                    <div
                      key={source.id}
                      className="rounded-lg border border-neutral-200 p-5"
                    >

                      <p className="text-[10px] uppercase tracking-wider text-neutral-400">
                        {source.publisher}
                      </p>

                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 block text-sm font-semibold text-[#792b40] hover:underline"
                      >
                        {source.title} ↗
                      </a>

                      <p className="mt-3 text-xs leading-6 text-neutral-500">
                        {source.summary}
                      </p>

                      <p className="mt-4 text-[10px] text-neutral-400">
                        Published: {source.publishedDate || "Unknown"}
                        {" · "}
                        Discovered: {source.discoveredDate}
                        {" · "}
                        Checked: {source.lastChecked || "Pending"}
                      </p>

                    </div>
                  ))}

                </div>
              )}

            </Section>
          </div>

          {/* INTERNAL NOTES */}

          <Section title="Internal Leadership Notes">

            <p className="whitespace-pre-wrap text-sm leading-7 text-neutral-500">
              {project.notes ||
                "No internal notes have been added."}
            </p>

          </Section>

          {/* ACTIVITY HISTORY */}

          <div id="activity" className="scroll-mt-8">

            <Section
              title="Activity & Change History"
              subtitle="Executive edits and AI-generated updates"
            >

              {project.changes.length === 0 ? (
                <div className="border-l-2 border-[#792b40] pl-5">

                  <p className="text-xs text-neutral-400">
                    {project.createdAt}
                  </p>

                  <p className="mt-2 text-sm font-medium">
                    Opportunity created
                  </p>

                  <p className="mt-2 text-xs text-neutral-400">
                    Source: {project.discoveredBy}
                  </p>

                </div>
              ) : (
                <div className="space-y-6">

                  {[...project.changes]
                    .sort((a, b) =>
                      b.date.localeCompare(a.date)
                    )
                    .map((change) => (
                      <div
                        key={change.id}
                        className="border-l-2 border-[#792b40] pl-5"
                      >

                        <p className="text-xs text-neutral-400">
                          {change.date}
                          {" · "}
                          {change.changedBy}
                        </p>

                        <p className="mt-2 text-sm font-semibold">
                          {change.field}
                        </p>

                        <p className="mt-2 text-xs text-neutral-400 line-through">
                          {change.previousValue}
                        </p>

                        <p className="mt-2 text-sm">
                          {change.newValue}
                        </p>

                        {change.reviewRequired && (
                          <p className="mt-3 text-xs font-medium text-amber-600">
                            Executive review required
                          </p>
                        )}

                      </div>
                    ))}

                </div>
              )}

            </Section>
          </div>

        </div>

        {/* RIGHT SIDEBAR */}

        <div className="space-y-6">

          {/* RECOMMENDED ACTION */}

          <section className="rounded-xl bg-[#792b40] p-6 text-white">

            <p className="text-[10px] uppercase tracking-[0.2em] text-white/60">
              Recommended Next Action
            </p>

            <p className="mt-4 text-lg font-medium leading-relaxed">
              {project.recommendedAction ||
                "Further project research required."}
            </p>

            <div className="mt-6 border-t border-white/20 pt-4">

              <p className="text-xs text-white/60">
                Assigned Executive
              </p>

              <p className="mt-2 text-sm font-medium">
                {project.assignedTo}
              </p>

            </div>
          </section>

          {/* PURSUIT DECISION */}

          <Section
            title="Pursuit Decision"
            subtitle="Executive-controlled opportunity status"
          >

            <div className="mb-5 rounded-md bg-neutral-100 p-4">

              <p className="text-xs text-neutral-500">
                Current Status
              </p>

              <p className="mt-2 text-lg font-semibold">
                {project.status}
              </p>

            </div>

            <div className="space-y-3">

              <button
                disabled
                className="w-full rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-left text-xs font-semibold text-emerald-700 disabled:opacity-60"
              >
                Award Project
              </button>

              <button
                disabled
                className="w-full rounded-md border border-neutral-200 bg-neutral-50 px-4 py-3 text-left text-xs font-semibold text-neutral-600 disabled:opacity-60"
              >
                Disregard Opportunity
              </button>

              <button
                disabled
                className="w-full rounded-md border border-red-200 bg-red-50 px-4 py-3 text-left text-xs font-semibold text-red-700 disabled:opacity-60"
              >
                Unsuccessful Pursuit
              </button>

              <button
                disabled
                className="w-full rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs font-semibold text-amber-700 disabled:opacity-60"
              >
                Place On Hold
              </button>

            </div>

            <p className="mt-4 text-[10px] leading-5 text-neutral-400">
              Decision controls will be activated when
              secure database access is connected.
            </p>

          </Section>

          {/* FINANCIAL SUMMARY */}

          <Section title="Financial Summary">

            <Detail
              label="Estimated Value"
              value={formatCurrency(project.estimatedValue)}
            />

            <Detail
              label="Estimated Design Fee"
              value={formatCurrency(project.estimatedDesignFee)}
            />

            <Detail
              label="Win Probability"
              value={
                project.winProbability === null
                  ? null
                  : `${project.winProbability}%`
              }
            />

            <Detail
              label="Weighted Value"
              value={formatCurrency(getWeightedValue(project))}
            />

            <Detail
              label="Awarded Value"
              value={formatCurrency(project.awardedValue)}
            />

          </Section>

          {/* PROJECT TIMELINE */}

          <Section title="Project Timeline">

            <Detail
              label="Origination Year"
              value={project.year}
            />

            <Detail
              label="Anticipated Award Year"
              value={project.anticipatedAwardYear}
            />

            <Detail
              label="Construction Year"
              value={project.anticipatedConstructionYear}
            />

            <Detail
              label="Bid Date"
              value={project.anticipatedBidDate}
            />

            <Detail
              label="Construction Start"
              value={project.anticipatedStartDate}
            />

            <Detail
              label="Next Follow-up"
              value={project.nextFollowUp}
            />

          </Section>

          {/* LOCATION */}

          <Section title="Project Location">

            <p className="text-sm font-semibold">
              {project.city}, {project.state}
            </p>

            <p className="mt-2 text-xs text-neutral-500">
              {project.address || "Exact address undetermined"}
            </p>

            <div className="mt-5 flex min-h-[150px] items-center justify-center rounded-lg bg-[#191f26] p-5 text-center">

              <div>
                <p className="text-3xl text-[#c47b90]">
                  ◎
                </p>

                <p className="mt-3 text-xs text-neutral-400">
                  Regional Map Integration
                </p>
              </div>

            </div>

            <p className="mt-4 text-xs text-neutral-400">
              Assigned market: {project.office}
            </p>

          </Section>

          {/* RECORD INFORMATION */}

          <Section title="Record Information">

            <Detail label="Record ID" value={project.id} />

            <Detail label="Created" value={project.createdAt} />

            <Detail label="Last Updated" value={project.updatedAt} />

          </Section>

        </div>

      </div>

    </div>
  );
}

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "../../../../lib/supabase/server";
import { loadOpportunities } from "../../data/loadOpportunities";
import { loadPursuitDecisions } from "../../data/loadPursuitDecisions";

import {
  formatCurrency,
  formatEstimatedValue,
  getFinancialEstimateLabel,
  getPriorityScore,
  getPriorityLevel,
  getWeightedValue,
} from "../../types/opportunity";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ pursuit?: string }>;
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

function decisionLabel(status: string) {
  return status === "Disregarded" ? "Passed" : status;
}


const decisionOptions = [
  { status: "Pursuing", label: "Pursuing", color: "border-[#792b40]/30 bg-[#792b40]/10 text-[#792b40]" },
  { status: "Active", label: "Return to Active Pipeline", color: "border-blue-200 bg-blue-50 text-blue-700" },
  { status: "Awarded", label: "Award Project", color: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  { status: "Disregarded", label: "Pass on Opportunity", color: "border-neutral-200 bg-neutral-50 text-neutral-600" },
  { status: "Unsuccessful", label: "Unsuccessful Pursuit", color: "border-red-200 bg-red-50 text-red-700" },
  { status: "On Hold", label: "Place On Hold", color: "border-amber-200 bg-amber-50 text-amber-700" },
];

export default async function OpportunityProfile({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const { pursuit } = await searchParams;
  const opportunities = await loadOpportunities();

  const project = opportunities.find(
    (p) => p.slug === slug
  );

  if (!project) {
    notFound();
  }

  const { canDecide } = await loadPursuitDecisions(project.id);
  const projectId = project.id;
  const currentStatus = project.status;
  const profilePath = `/forward100/opportunities/${encodeURIComponent(project.slug)}`;

  async function saveDecision(formData: FormData) {
    "use server";

    const submitted = formData.get("decision");
    const read = (key: string) => {
      const value = formData.get(key);
      return typeof value === "string" ? value.trim() : "";
    };

    const selected = typeof submitted === "string" ? submitted : "";
    const reason = read("reason");
    const notes = read("notes");
    const competitor = selected === "Unsuccessful" ? read("successfulCompetitor") : "";
    const rawValue = selected === "Awarded" ? read("awardedValue") : "";
    const value = rawValue ? Number(rawValue) : null;

    if (
      !["Active", "Pursuing", "Awarded", "Disregarded", "Unsuccessful", "On Hold"].includes(selected) ||
      selected === currentStatus ||
      reason.length > 2000 ||
      notes.length > 4000 ||
      competitor.length > 300 ||
      (rawValue !== "" &&
        (!/^\d{1,12}(\.\d{1,2})?$/.test(rawValue) ||
          value === null || !Number.isFinite(value) || value < 0 ||
          value > 999999999999.99))
    ) {
      redirect(`${profilePath}?pursuit=invalid`);
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) redirect("/forward100-login");

    const { error } = await supabase.rpc("forward100_record_pursuit_decision", {
      p_opportunity_id: projectId,
      p_expected_status: currentStatus,
      p_decision: selected,
      p_reason: reason,
      p_notes: notes,
      p_awarded_value: value,
      p_successful_competitor: competitor,
    });

    if (error) {
      console.error("Forward100 pursuit decision:", error.code, error.message);
      const result =
        error.code === "42501" ? "denied" :
        error.code === "40001" ? "stale" :
        error.code === "22023" ? "invalid" : "error";
      redirect(`${profilePath}?pursuit=${result}`);
    }

    revalidatePath("/forward100");
    revalidatePath("/forward100/opportunities");
    revalidatePath("/forward100/history");
    revalidatePath("/forward100/markets");
    revalidatePath(profilePath);
    redirect(`${profilePath}?pursuit=${selected === "Active" ? "reactivated" : "saved"}`);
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

      {canDecide && (
        <div className="flex justify-end">
          <Link href={`${profilePath}/edit`} className="rounded-md bg-[#792b40] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#602033]">
            Edit Project
          </Link>
        </div>
      )}
      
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
              {project.recordCode || project.id}
            </span>

            <span className="rounded-full bg-white/10 px-3 py-1 text-[10px]">
              {decisionLabel(project.status)}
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
                {formatEstimatedValue(project)}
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

      {/* MAIN CONTENT */}

      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_340px]">

        <div className="min-w-0 space-y-7">

          {/* OVERVIEW */}

          <div id="overview" className="scroll-mt-8">

            <Section
              title="Project Overview"
              subtitle="Scope, location, financials and schedule"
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

              <div className="mt-6 border-t border-neutral-100 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Location
                </h3>
                <div className="mt-2 grid gap-x-8 md:grid-cols-2">
                  <div>
                    <Detail
                      label="City / State"
                      value={[project.city, project.state].filter(Boolean).join(", ")}
                    />
                    <Detail label="Address" value={project.address} />
                  </div>
                  <div>
                    <Detail label="Regional Office" value={project.office} />
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-8 border-t border-neutral-100 pt-5 md:grid-cols-2">
                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Financials
                  </h3>
                  <Detail label="Estimated Value" value={formatEstimatedValue(project)} />
                  <div className="my-3 rounded-md bg-neutral-50 p-3 text-xs leading-relaxed text-neutral-600">
                    <p className="font-medium">{getFinancialEstimateLabel(project)}</p>
                    {project.financialEstimate?.kind === "ai-estimate" &&
                      project.financialEstimate.low !== null &&
                      project.financialEstimate.high !== null && (
                        <p className="mt-2">
                          Planning range: {formatCurrency(project.financialEstimate.low)} – {formatCurrency(project.financialEstimate.high)}
                        </p>
                    )}
                    {project.financialEstimate?.rationale && (
                      <p className="mt-2">{project.financialEstimate.rationale}</p>
                    )}
                    {project.financialEstimate?.sourceUrl && (
                      <a className="mt-2 inline-block font-semibold text-[#792b40] underline"
                        href={project.financialEstimate.sourceUrl} target="_blank" rel="noopener noreferrer">
                        View published budget source
                      </a>
                    )}
                  </div>
                  <Detail label="Estimated Design Fee" value={formatCurrency(project.estimatedDesignFee)} />
                  <Detail
                    label="Win Probability"
                    value={project.winProbability === null ? null : `${project.winProbability}%`}
                  />
                  <Detail label="Weighted Value" value={formatCurrency(getWeightedValue(project))} />
                  <Detail label="Awarded Value" value={formatCurrency(project.awardedValue)} />
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Timeline
                  </h3>
                  <Detail label="Pipeline Year" value={project.year} />
                  <Detail label="Anticipated Award Year" value={project.anticipatedAwardYear} />
                  <Detail label="Construction Year" value={project.anticipatedConstructionYear} />
                  <Detail label="Bid Date" value={project.anticipatedBidDate} />
                  <Detail label="Construction Start" value={project.anticipatedStartDate} />
                  <Detail label="Next Follow-up" value={project.nextFollowUp} />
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
{/* SUPPORTING DOCUMENT LINKS */}

{project.sources.length > 0 && (
  <div className="mt-6 border-t border-white/10 pt-5">

    <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
      Supporting Documents & Sources
    </p>

    <div className="mt-3 space-y-3">
      {project.sources.map((source) => (
        <a
          key={source.id}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-xs font-medium text-[#c47b90] hover:underline"
        >
          {source.title} ↗
        </a>
      ))}
    </div>

  </div>
)}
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

          {/* INTERNAL NOTES */}

          <Section title="Internal Leadership Notes">

            <p className="whitespace-pre-wrap text-sm leading-7 text-neutral-500">
              {project.notes ||
                "No internal notes have been added."}
            </p>

          </Section>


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
              <p className="text-xs text-neutral-500">Current Status</p>
              <p className="mt-2 text-lg font-semibold">{decisionLabel(project.status)}</p>
            </div>

            {pursuit === "reactivated" && (
              <div role="status" className="mb-4 rounded-md bg-blue-50 p-3 text-xs leading-5 text-blue-700">
                Project returned to the active pipeline. Previous decisions remain in its history.
                <Link href="/forward100/opportunities" className="mt-2 block font-semibold hover:underline">
                  View active opportunities →
                </Link>
              </div>
            )}
            {pursuit === "saved" && (
              <p role="status" className="mb-4 rounded-md bg-emerald-50 p-3 text-xs text-emerald-700">
                Decision saved to Pursuit History.
              </p>
            )}
            {pursuit === "invalid" && (
              <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-xs text-red-700">
                Check the selected decision and contract value, then try again.
              </p>
            )}
            {pursuit === "stale" && (
              <p role="alert" className="mb-4 rounded-md bg-amber-50 p-3 text-xs text-amber-800">
                Another executive updated this project. Review its current status before trying again.
              </p>
            )}
            {pursuit === "denied" && (
              <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-xs text-red-700">
                Your account is not authorized to make this decision.
              </p>
            )}
            {pursuit === "error" && (
              <p role="alert" className="mb-4 rounded-md bg-red-50 p-3 text-xs text-red-700">
                The decision could not be saved. No partial decision was recorded.
              </p>
            )}

            {canDecide ? (
              <form action={saveDecision} className="space-y-4">
                <fieldset className="space-y-3">
                  <legend className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
                    Select a decision
                  </legend>
                  {decisionOptions.filter((option) => option.status !== project.status).map((option) => (
                    <label
                      key={option.status}
                      className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-xs font-semibold ${option.color}`}
                    >
                      <input
                        type="radio"
                        name="decision"
                        value={option.status}
                        required
                        className="accent-[#792b40]"
                      />
                      {option.label}
                    </label>
                  ))}
                </fieldset>

                <label className="block">
                  <span className="text-xs font-medium text-neutral-600">Decision Reason</span>
                  <textarea
                    name="reason"
                    rows={3}
                    maxLength={2000}
                    placeholder="Optional reason for the decision"
                    className="mt-2 w-full resize-y rounded-md border border-neutral-200 p-3 text-xs"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-neutral-600">Awarded Contract Value ($)</span>
                  <input
                    name="awardedValue"
                    type="number"
                    min="0"
                    max="999999999999.99"
                    step="0.01"
                    placeholder="If awarded; leave blank if unknown"
                    className="mt-2 w-full rounded-md border border-neutral-200 p-3 text-xs"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-neutral-600">Successful Contractor</span>
                  <input
                    name="successfulCompetitor"
                    type="text"
                    maxLength={300}
                    placeholder="If unsuccessful and known"
                    className="mt-2 w-full rounded-md border border-neutral-200 p-3 text-xs"
                  />
                </label>

                <label className="block">
                  <span className="text-xs font-medium text-neutral-600">Additional Notes</span>
                  <textarea
                    name="notes"
                    rows={2}
                    maxLength={4000}
                    placeholder="Optional internal notes"
                    className="mt-2 w-full resize-y rounded-md border border-neutral-200 p-3 text-xs"
                  />
                </label>

                <button
                  type="submit"
                  className="w-full rounded-md bg-[#792b40] px-4 py-3 text-xs font-semibold text-white hover:bg-[#602033]"
                >
                  Save Pursuit Decision
                </button>

                <p className="text-[10px] leading-5 text-neutral-400">
                  Saving records your name, the decision date and the previous status. Active and Pursuing projects remain in the open pipeline. Previous decisions are preserved in the audit trail.
                </p>
              </form>
            ) : (
              <p className="text-xs leading-6 text-neutral-500">
                Only administrators and executives can record pursuit decisions.
              </p>
            )}
          </Section>




       
        </div>

      </div>

    </div>
  );
}

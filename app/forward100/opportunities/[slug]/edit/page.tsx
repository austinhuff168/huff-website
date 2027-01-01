import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "../../../../../lib/supabase/server";
import { loadOpportunities } from "../../../data/loadOpportunities";
import { loadPursuitDecisions } from "../../../data/loadPursuitDecisions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ error?: string; notice?: string }>;
};

type Field = {
  name: string;
  label: string;
  value: string;
  kind?: "text" | "textarea" | "number" | "date" | "select" | "list";
  options?: readonly string[];
  min?: number;
  max?: number;
  integer?: boolean;
  required?: boolean;
};

const offices = ["Aberdeen", "Sioux Falls", "Norfolk", "Strategic Markets"];
const markets = ["Commercial", "Healthcare", "Education", "Industrial", "Municipal", "Residential", "Financial", "Religious", "Hospitality", "Retail", "Other"];
const stages = ["Early Signal", "Planning", "Feasibility", "Design", "Procurement", "Bidding", "Negotiation", "Construction", "Completed"];
const deliveries = ["Design-Build", "CMAR", "Negotiated", "Hard Bid", "Design Only", "Undetermined"];
const divisions = ["Construction", "Design", "Development", "Concrete", "Steel"];
const verification = ["Unreviewed", "Needs Verification", "Verified"];

const inputClass = "mt-2 w-full rounded-md border border-neutral-200 bg-white px-3 py-3 text-sm text-neutral-800 outline-none focus:border-[#792b40]";
const text = (value: string | number | null | undefined) => value == null ? "" : String(value);
const date = (value: string | null) => value?.slice(0, 10) ?? "";
const field = (name: string, label: string, value: string | number | null, options: Partial<Field> = {}): Field => ({
  name, label, value: text(value), ...options,
});

function FieldInput({ f }: { f: Field }) {
  const wide = f.kind === "textarea" || f.kind === "list";
  return (
    <label className={wide ? "block md:col-span-2" : "block"}>
      <span className="text-xs font-semibold text-neutral-600">{f.label}{f.required ? " *" : ""}</span>
      {wide ? (
        <textarea name={f.name} defaultValue={f.value} rows={f.name === "description" ? 6 : 3}
          maxLength={12000} placeholder={f.kind === "list" ? "One item per line" : "Leave blank if unknown"}
          required={f.required} className={inputClass} />
      ) : f.kind === "select" ? (
        <select name={f.name} defaultValue={f.value} className={inputClass}>
          {f.options?.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <input name={f.name} defaultValue={f.value} required={f.required}
          type={f.kind === "number" ? "number" : f.kind === "date" ? "date" : "text"}
          min={f.min} max={f.max} step={f.kind === "number" ? (f.integer ? "1" : "any") : undefined}
          maxLength={f.kind === "text" || !f.kind ? 1000 : undefined}
          placeholder={f.kind === "date" ? undefined : "Unknown"}
          className={inputClass} />
      )}
    </label>
  );
}

function parse(f: Field, value: string): string | number | string[] | null {
  const trimmed = value.trim();
  if (f.kind === "list") {
    const values = trimmed.split(/\r?\n/).map((v) => v.trim()).filter(Boolean);
    if (values.length > 50 || values.some((v) => v.length > 500)) throw Error("List too long");
    return values;
  }
  if (f.required && !trimmed) throw Error("Required field missing");
  if (f.kind === "select") {
    if (!f.options?.includes(trimmed)) throw Error("Invalid option");
    return trimmed;
  }
  if (!trimmed) return null;
  if (f.kind === "number") {
    const n = Number(trimmed);
    if (!Number.isFinite(n) || (f.integer && !Number.isInteger(n))
      || (f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) throw Error("Invalid number");
    return n;
  }
  if (f.kind === "date") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) throw Error("Invalid date");
    const d = new Date(trimmed + "T00:00:00Z");
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== trimmed) throw Error("Invalid date");
    return trimmed;
  }
  if (trimmed.length > (f.name === "name" ? 250 : f.kind === "textarea" ? 12000 : 1000)) throw Error("Text too long");
  return trimmed;
}

function read(form: FormData, key: string) {
  const value = form.get(key);
  if (typeof value !== "string") throw Error("Missing field");
  return value;
}

function optionalSource(form: FormData) {
  const raw = read(form, "source_url").trim();
  const title = read(form, "source_title").trim();
  if (!raw && !title) return null;
  if (!raw || raw.length > 4000 || title.length > 300) throw Error("Invalid source");
  const url = new URL(raw);
  if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) throw Error("Invalid source URL");
  return { title: title || url.hostname, url: url.href, publisher: url.hostname };
}

// The government geocoder only receives the project street, city and state.
type GeocodedPoint = { latitude: number; longitude: number };
type AddressMatch = {
  coordinates?: { x?: unknown; y?: unknown };
  addressComponents?: { city?: unknown; state?: unknown };
};
const stateNames: Record<string, string> = {
  ALABAMA:"AL", ALASKA:"AK", ARIZONA:"AZ", ARKANSAS:"AR", CALIFORNIA:"CA",
  COLORADO:"CO", CONNECTICUT:"CT", DELAWARE:"DE", FLORIDA:"FL", GEORGIA:"GA",
  HAWAII:"HI", IDAHO:"ID", ILLINOIS:"IL", INDIANA:"IN", IOWA:"IA",
  KANSAS:"KS", KENTUCKY:"KY", LOUISIANA:"LA", MAINE:"ME", MARYLAND:"MD",
  MASSACHUSETTS:"MA", MICHIGAN:"MI", MINNESOTA:"MN", MISSISSIPPI:"MS",
  MISSOURI:"MO", MONTANA:"MT", NEBRASKA:"NE", NEVADA:"NV",
  "NEW HAMPSHIRE":"NH", "NEW JERSEY":"NJ", "NEW MEXICO":"NM", "NEW YORK":"NY",
  "NORTH CAROLINA":"NC", "NORTH DAKOTA":"ND", OHIO:"OH", OKLAHOMA:"OK",
  OREGON:"OR", PENNSYLVANIA:"PA", "RHODE ISLAND":"RI", "SOUTH CAROLINA":"SC",
  "SOUTH DAKOTA":"SD", TENNESSEE:"TN", TEXAS:"TX", UTAH:"UT", VERMONT:"VT",
  VIRGINIA:"VA", WASHINGTON:"WA", "WEST VIRGINIA":"WV", WISCONSIN:"WI",
  WYOMING:"WY", "DISTRICT OF COLUMBIA":"DC",
};

function normalizedCity(value: unknown) {
  return typeof value === "string" ? value.toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
}

function stateCode(value: unknown) {
  if (typeof value !== "string") return "";
  const normalized = value.trim().toUpperCase().replace(/\./g, "").replace(/\s+/g, " ");
  return stateNames[normalized] || (/^[A-Z]{2}$/.test(normalized) ? normalized : "");
}

async function geocodeAddress(street: string, city: string, state: string): Promise<GeocodedPoint | null> {
  const code = stateCode(state);
  if (!street.trim() || !city.trim() || !code) return null;
  try {
    const url = new URL("https://geocoding.geo.census.gov/geocoder/locations/address");
    url.search = new URLSearchParams({
      street: street.trim(), city: city.trim(), state: code,
      benchmark: "Public_AR_Current", format: "json",
    }).toString();
    const response = await fetch(url, {
      cache: "no-store", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const data: { result?: { addressMatches?: AddressMatch[] } } = await response.json();
    const matches = data.result?.addressMatches;
    if (!Array.isArray(matches)) return null;
    const valid = matches.filter((item) =>
      normalizedCity(item.addressComponents?.city) === normalizedCity(city)
      && stateCode(item.addressComponents?.state) === code
      && typeof item.coordinates?.x === "number"
      && typeof item.coordinates?.y === "number"
      && Number.isFinite(item.coordinates.x) && Number.isFinite(item.coordinates.y)
      && item.coordinates.x >= -180 && item.coordinates.x <= 180
      && item.coordinates.y >= -90 && item.coordinates.y <= 90
    );
    // Reject ambiguous matches: do not guess the site.
    if (valid.length !== 1) return null;
    const point = valid[0].coordinates;
    if (typeof point?.x !== "number" || typeof point.y !== "number") return null;
    return { latitude: point.y, longitude: point.x };
  } catch {
    return null;
  }
}

export default async function EditOpportunity({ params, searchParams }: Props) {
  const { slug } = await params;
  const { error, notice } = await searchParams;
  const project = (await loadOpportunities()).find((p) => p.slug === slug);
  if (!project) notFound();

  const { canDecide } = await loadPursuitDecisions(project.id);
  const profile = `/forward100/opportunities/${encodeURIComponent(project.slug)}`;
  if (!canDecide) redirect(profile);

  const id = project.id;
  const expected = project.updatedAt || null;
  const yr = { kind: "number" as const, min: 1900, max: 2100, integer: true };
  const money = { kind: "number" as const, min: 0, max: 999999999999.99 };
  const percent = { kind: "number" as const, min: 0, max: 100 };
  const groups: { title: string; fields: Field[] }[] = [
    { title: "Project information", fields: [
      field("name", "Project name", project.name, { required: true }),
      field("year", "Pipeline filing year", project.year, { ...yr, required: true }),
      field("description", "Project description", project.description, { kind: "textarea" }),
      field("office", "Regional office", project.office, { kind: "select", options: offices }),
      field("market", "Market sector", project.market, { kind: "select", options: markets }),
      field("stage", "Project stage", project.stage, { kind: "select", options: stages }),
      field("delivery_method", "Delivery method", project.deliveryMethod, { kind: "select", options: deliveries }),
    ]},
    { title: "Location", fields: [
      field("city", "City", project.city),
      field("state", "State (e.g. SD)", project.state),
      field("address", "Street address", project.address),
    ]},
    { title: "Financial information", fields: [
      field("estimated_value", "Estimated construction value ($)", project.estimatedValue, money),
      field("estimated_design_fee", "Estimated design fee ($)", project.estimatedDesignFee, money),
      field("square_footage", "Square footage", project.squareFootage, { kind: "number", min: 0, max: 1000000000 }),
      field("win_probability", "Win probability (%)", project.winProbability, percent),
    ]},
    { title: "Client & schedule", fields: [
      field("client", "Owner / client", project.client),
      field("architect", "Architect", project.architect),
      field("developer", "Developer", project.developer),
      field("assigned_to", "Assigned executive", project.assignedTo),
      field("anticipated_award_year", "Anticipated award year", project.anticipatedAwardYear, yr),
      field("anticipated_construction_year", "Anticipated construction year", project.anticipatedConstructionYear, yr),
      field("anticipated_bid_date", "Anticipated bid date", date(project.anticipatedBidDate), { kind: "date" }),
      field("anticipated_start_date", "Anticipated start date", date(project.anticipatedStartDate), { kind: "date" }),
    ]},
    { title: "Strategy & verification", fields: [
      field("strategic_rationale", "Strategic rationale", project.strategicRationale, { kind: "textarea" }),
      field("recommended_action", "Recommended next action", project.recommendedAction, { kind: "textarea" }),
      field("risks", "Potential risks", project.risks.join("\n"), { kind: "list" }),
      field("competitors", "Known competitors", project.competitors.join("\n"), { kind: "list" }),
      field("notes", "Internal leadership notes", project.notes, { kind: "textarea" }),
      field("verification_status", "Verification status", project.verificationStatus, { kind: "select", options: verification }),
    ]},
  ];
  const scoring = [
    { key: "strategicFit", label: "Strategic fit", value: project.priorityAssessment.strategicFit },
    { key: "probability", label: "Probability assessment", value: project.priorityAssessment.probability },
    { key: "preferredDelivery", label: "Preferred delivery", value: project.priorityAssessment.preferredDelivery },
    { key: "earlyInfluence", label: "Early influence", value: project.priorityAssessment.earlyInfluence },
    { key: "siouxFallsFocus", label: "Sioux Falls focus", value: project.priorityAssessment.siouxFallsFocus },
  ];
  const oldDivisions = [...project.divisions].sort();
  const currentLocation = {
    address: project.address, city: project.city, state: project.state,
    latitude: project.latitude, longitude: project.longitude,
  };

  async function save(formData: FormData) {
    "use server";
    const patch: Record<string, unknown> = {};
    let source: ReturnType<typeof optionalSource> = null;
    try {
      for (const f of groups.flatMap((g) => g.fields)) {
        const value = parse(f, read(formData, f.name));
        if (JSON.stringify(value) !== JSON.stringify(parse(f, f.value))) patch[f.name] = value;
      }
      const nextDivisions = [...new Set(formData.getAll("divisions"))].map(String).sort();
      if (nextDivisions.some((d) => !divisions.includes(d))) throw Error("Invalid division");
      if (JSON.stringify(nextDivisions) !== JSON.stringify(oldDivisions)) patch.divisions = nextDivisions;

      const nextScores: Record<string, number> = {};
      let changedScore = false;
      for (const s of scoring) {
        const raw = read(formData, "score_" + s.key).trim();
        if (!raw) throw Error("Missing score");
        const n = Number(raw);
        if (!Number.isFinite(n) || n < 0 || n > 100) throw Error("Invalid score");
        nextScores[s.key] = n;
        if (n !== s.value) changedScore = true;
      }
      if (changedScore) patch.priority_assessment = nextScores;
      source = optionalSource(formData);
    } catch {
      redirect(profile + "/edit?error=invalid");
    }

    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) redirect("/forward100-login");

    // Reuse accurate saved coordinates unless the location changes.
    // A previously imported project with no coordinates can be mapped by
    // simply saving its existing street address.
    const locationChanged = ["address", "city", "state"].some((key) => key in patch);
    const hadPoint = currentLocation.latitude !== null && currentLocation.longitude !== null;
    const nextAddress = "address" in patch ? text(patch.address as string | null) : currentLocation.address;
    const nextCity = "city" in patch ? text(patch.city as string | null) : currentLocation.city;
    const nextState = "state" in patch ? text(patch.state as string | null) : currentLocation.state;
    let unmatched = false;

    if (locationChanged || !hadPoint) {
      if (nextAddress.trim()) {
        const point = await geocodeAddress(nextAddress, nextCity, nextState);
        if (point) {
          patch.latitude = point.latitude;
          patch.longitude = point.longitude;
        } else {
          unmatched = true;
          if (locationChanged) {
            patch.latitude = null;
            patch.longitude = null;
          }
        }
      } else if (locationChanged) {
        patch.latitude = null;
        patch.longitude = null;
      }
    }

    if (!Object.keys(patch).length && !source) {
      redirect(unmatched ? profile + "/edit?notice=address-unmatched" : profile);
    }

    const { error: saveError } = await supabase.rpc("forward100_edit_opportunity", {
      p_opportunity_id: id, p_expected_updated_at: expected, p_patch: patch, p_source: source,
    });
    if (saveError) {
      console.error("Forward100 project edit:", saveError.code, saveError.message);
      const code = saveError.code === "40001" ? "stale" : saveError.code === "42501" ? "denied" : saveError.code === "22023" ? "invalid" : "save";
      redirect(profile + "/edit?error=" + code);
    }

    revalidatePath("/forward100");
    revalidatePath("/forward100/opportunities");
    revalidatePath("/forward100/markets");
    revalidatePath("/forward100/history");
    revalidatePath(profile);
    redirect(unmatched ? profile + "/edit?notice=address-unmatched" : profile);
  }

  const errorText: Record<string, string> = {
    stale: "This project was updated by someone else. Review the latest values and save again.",
    invalid: "Check your entries. No changes were saved.",
    denied: "You are not authorized to edit this project.",
    save: "The changes could not be saved. Check the terminal error and try again.",
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <Link href={profile} className="text-xs font-semibold text-[#792b40] hover:underline">← Back to project</Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Edit Project</h1>
        <p className="mt-2 text-sm text-neutral-500">{project.name}</p>
        <p className="mt-2 text-xs leading-5 text-neutral-500">Leave unknown information blank. Only changed fields are saved. Pursuit decisions and AI research history remain separate.</p>
      </header>

      {error && <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-700">{errorText[error] ?? errorText.save}</p>}
      {notice === "address-unmatched" && (
        <p role="status" className="rounded-md bg-amber-50 p-4 text-sm text-amber-800">
          Project information is retained, but the address could not be matched. Enter a numbered street address, city and state, then save again. No new map pin was placed.
        </p>
      )}

      <form action={save} className="space-y-6">
        {groups.map((group) => (
          <section key={group.title} className="rounded-xl border border-neutral-200 bg-white p-6">
            <h2 className="text-lg font-semibold">{group.title}</h2>
            {group.title === "Location" && <p className="mt-2 text-xs text-neutral-500">Enter the numbered street address, city and state. Forward100 will automatically locate the project on the map when you save.</p>}
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {group.fields.map((f) => <FieldInput key={f.name} f={f} />)}
            </div>
            {group.title === "Project information" && (
              <fieldset className="mt-6 border-t border-neutral-100 pt-5">
                <legend className="text-xs font-semibold text-neutral-600">Applicable Huff businesses</legend>
                <div className="mt-3 flex flex-wrap gap-4">
                  {divisions.map((d) => <label key={d} className="flex items-center gap-2 text-sm"><input type="checkbox" name="divisions" value={d} defaultChecked={oldDivisions.some((existing) => existing === d)} className="accent-[#792b40]"/> {d}</label>)}
                </div>
              </fieldset>
            )}
          </section>
        ))}
        <details className="rounded-xl border border-neutral-200 bg-white p-6">
          <summary className="cursor-pointer text-lg font-semibold">Priority scoring</summary>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {scoring.map((s) => <FieldInput key={s.key} f={field("score_" + s.key, s.label + " (0–100)", s.value, { ...percent, required: true })} />)}
          </div>
        </details>
        <section className="rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-lg font-semibold">Supporting sources</h2>
          {project.sources.length > 0 && <ul className="mt-4 space-y-2">{project.sources.map((s) => <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer" className="break-words text-sm text-[#792b40] hover:underline">{s.title} ↗</a></li>)}</ul>}
          <p className="mt-4 text-xs text-neutral-500">Optionally add a public document or PDF link. Existing sources are retained.</p>
          <div className="mt-4 grid gap-5 md:grid-cols-2">
            <label className="block text-xs font-semibold text-neutral-600">Document title<input className={inputClass} name="source_title" maxLength={300} /></label>
            <label className="block text-xs font-semibold text-neutral-600">Source URL<input className={inputClass} name="source_url" type="url" maxLength={4000} placeholder="https://..." /></label>
          </div>
        </section>
        <div className="flex flex-wrap items-center justify-end gap-4 rounded-xl border border-neutral-200 bg-white p-5">
          <Link href={profile} className="rounded-md border border-neutral-200 px-5 py-3 text-sm font-medium">Cancel</Link>
          <button type="submit" className="rounded-md bg-[#792b40] px-6 py-3 text-sm font-semibold text-white hover:bg-[#602033]">Save Project</button>
        </div>
      </form>
    </div>
  );
}
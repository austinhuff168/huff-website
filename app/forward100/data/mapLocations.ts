import "server-only";
import type { Opportunity } from "../types/opportunity";

// Display-only map location. Project record coordinates are never overwritten.
export type MapLocation = { latitude: number; longitude: number; precision: "stored" | "street" | "city" };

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
      next: { revalidate: 86400 }, signal: AbortSignal.timeout(4500),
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


const stateFips: Record<string, string> = {
  AL:"01",AK:"02",AZ:"04",AR:"05",CA:"06",CO:"08",CT:"09",DE:"10",DC:"11",
  FL:"12",GA:"13",HI:"15",ID:"16",IL:"17",IN:"18",IA:"19",KS:"20",KY:"21",
  LA:"22",ME:"23",MD:"24",MA:"25",MI:"26",MN:"27",MS:"28",MO:"29",MT:"30",
  NE:"31",NV:"32",NH:"33",NJ:"34",NM:"35",NY:"36",NC:"37",ND:"38",OH:"39",
  OK:"40",OR:"41",PA:"42",RI:"44",SC:"45",SD:"46",TN:"47",TX:"48",UT:"49",
  VT:"50",VA:"51",WA:"53",WV:"54",WI:"55",WY:"56",
};

function finitePoint(latitude: unknown, longitude: unknown): GeocodedPoint | null {
  const lat = typeof latitude === "number" || (typeof latitude === "string" && latitude.trim()) ? Number(latitude) : NaN;
  const lon = typeof longitude === "number" || (typeof longitude === "string" && longitude.trim()) ? Number(longitude) : NaN;
  return Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180
    ? { latitude: lat, longitude: lon } : null;
}

type Place = { attributes?: { BASENAME?: unknown; STATE?: unknown; INTPTLAT?: unknown; INTPTLON?: unknown } };

// TIGERweb publishes representative internal points for incorporated places
// (layer 4) and census-designated places (layer 5). Search exact name and state.
async function geocodeCity(city: string, state: string): Promise<GeocodedPoint | null> {
  const normalized = city.trim().toUpperCase().replace(/\s+/g," ");
  const fips = stateFips[stateCode(state)];
  if (!normalized || normalized.length > 100 || !fips) return null;
  // Escape literals for the standardized REST query. No arbitrary URL input.
  const name = normalized.replace(/'/g, "''");
  for (const layer of [4,5]) {
    try {
      const url = new URL("https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Places_CouSub_ConCity_SubMCD/MapServer/" + layer + "/query");
      url.search = new URLSearchParams({
        where: "STATE = '" + fips + "' AND UPPER(BASENAME) = '" + name + "'",
        outFields: "BASENAME,STATE,INTPTLAT,INTPTLON",
        returnGeometry: "false", resultRecordCount: "5", f: "json",
      }).toString();
      const response = await fetch(url, {
        next: { revalidate: 604800 }, signal: AbortSignal.timeout(4500),
      });
      if (!response.ok) continue;
      const data: { features?: Place[]; exceededTransferLimit?: boolean } = await response.json();
      if (!Array.isArray(data.features) || data.exceededTransferLimit) continue;

      const places = data.features.filter((feature) =>
        normalizedCity(feature.attributes?.BASENAME) === normalizedCity(city)
        && feature.attributes?.STATE === fips
      );
      if (places.length > 1) return null;
      if (places.length === 1) {
        const attributes = places[0].attributes;
        const point = finitePoint(attributes?.INTPTLAT, attributes?.INTPTLON);
        if (point) return point;
      }
    } catch { /* try the next place layer */ }
  }
  return null;
}

// Share lookups for projects in the same city or at the same address.
// The Next.js fetch cache also prevents repeated successful requests.
export async function attachMapLocations<T extends Opportunity>(
  projects: T[]
): Promise<Array<T & { mapLocation: MapLocation | null }>> {
  const cityCache = new Map<string, Promise<GeocodedPoint | null>>();
  const streetCache = new Map<string, Promise<GeocodedPoint | null>>();
  function memo(
    cache: Map<string, Promise<GeocodedPoint | null>>,
    key: string, resolve: () => Promise<GeocodedPoint | null>
  ) {
    let result = cache.get(key);
    if (!result) {
      result = resolve();
      cache.set(key, result);
    }
    return result;
  }

  async function locate(project: T): Promise<MapLocation | null> {
    const stored = finitePoint(project.latitude, project.longitude);
    if (stored) return { ...stored, precision: "stored" };

    const city = project.city.trim();
    const state = stateCode(project.state);
    const address = project.address.trim();
    if (!city || !state) return null;
    const cityKey = normalizedCity(city) + "|" + state;

    if (address) {
      const point = await memo(streetCache, address.toUpperCase() + "|" + cityKey,
        () => geocodeAddress(address, city, state));
      if (point) return { ...point, precision: "street" };
    }

    const center = await memo(cityCache, cityKey, () => geocodeCity(city, state));
    return center ? { ...center, precision: "city" } : null;
  }

  // Forward100 currently has a small active pipeline. Limit concurrent
  // lookups even when a larger historical register has accumulated.
  const mapped: Array<T & { mapLocation: MapLocation | null }> = [];
  for (let start = 0; start < projects.length; start += 8) {
    mapped.push(...await Promise.all(projects.slice(start, start + 8).map(async (project) => ({
      ...project, mapLocation: await locate(project),
    }))));
  }
  return mapped;
}

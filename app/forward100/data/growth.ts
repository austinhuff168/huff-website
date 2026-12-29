
export type AnnualRevenue = {
  year: number;
  aberdeen: number;
  siouxFalls: number;
  norfolk: number;
  concrete: number;
  steel: number;
  design: number;
};

// IMPORTANT:
// ALL VALUES ARE ILLUSTRATIVE PLACEHOLDERS.
// These figures are not verified company financial results.
// Replace with actual accounting data before executive use.
// All amounts are expressed in dollars.
// Exclude intercompany revenue to prevent double counting.

export const revenueHistory: AnnualRevenue[] = [
  {
    year: 2020,
    aberdeen: 23000000,
    siouxFalls: 2000000,
    norfolk: 4000000,
    concrete: 2000000,
    steel: 1000000,
    design: 0,
  },
  {
    year: 2021,
    aberdeen: 25000000,
    siouxFalls: 3000000,
    norfolk: 5000000,
    concrete: 2500000,
    steel: 1500000,
    design: 0,
  },
  {
    year: 2022,
    aberdeen: 27000000,
    siouxFalls: 4000000,
    norfolk: 6000000,
    concrete: 3000000,
    steel: 2000000,
    design: 0,
  },
  {
    year: 2023,
    aberdeen: 28000000,
    siouxFalls: 5000000,
    norfolk: 7000000,
    concrete: 3500000,
    steel: 2500000,
    design: 0,
  },
  {
    year: 2024,
    aberdeen: 29000000,
    siouxFalls: 6000000,
    norfolk: 8000000,
    concrete: 4000000,
    steel: 3000000,
    design: 0,
  },
  {
    year: 2025,
    aberdeen: 30000000,
    siouxFalls: 7000000,
    norfolk: 8500000,
    concrete: 4500000,
    steel: 3000000,
    design: 0,
  },
  {
    year: 2026,
    aberdeen: 30000000,
    siouxFalls: 8000000,
    norfolk: 9000000,
    concrete: 5000000,
    steel: 3000000,
    design: 0,
  },
{
  year: 2027,
  aberdeen: 5000000,
  siouxFalls: 2000000,
  norfolk: 1500000,
  concrete: 800000,
  steel: 500000,
  design: 200000,
},
];

export const growthConfig = {
  revenueTarget: 100000000,
  targetYear: 2030,
  dataVerified: false,
};

export const businessUnits = [
  {
    key: "aberdeen",
    name: "Aberdeen",
    category: "Regional Office",
    color: "#292929",
  },
  {
    key: "siouxFalls",
    name: "Sioux Falls",
    category: "Regional Office",
    color: "#792b40",
  },
  {
    key: "norfolk",
    name: "Norfolk",
    category: "Regional Office",
    color: "#64748b",
  },
  {
    key: "concrete",
    name: "Huff Concrete",
    category: "Affiliated Business",
    color: "#a38b73",
  },
  {
    key: "steel",
    name: "Huff Steel",
    category: "Affiliated Business",
    color: "#59736b",
  },
  {
    key: "design",
    name: "Huff Design",
    category: "Affiliated Business",
    color: "#c47b90",
  },
] as const;

export function getTotalRevenue(
  record: AnnualRevenue
): number {
  return (
    record.aberdeen +
    record.siouxFalls +
    record.norfolk +
    record.concrete +
    record.steel +
    record.design
  );
}

export function formatMillions(value: number) {
  return `$${(value / 1000000).toFixed(1)}M`;
}

export function formatDollars(value: number) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export function calculateGrowth(
  current: number,
  previous: number
): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

export function formatGrowth(value: number | null) {
  if (value === null) return "—";

  return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
}

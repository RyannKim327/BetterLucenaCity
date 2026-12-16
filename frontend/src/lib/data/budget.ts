// Client-side view of the BetterGov.ph PH Budget Data API.
// Data may be unavailable due to network/CORS; callers handle failures.
const BASE_URL = "https://budget.bettergov.ph/api/v1";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`);
  if (!res.ok) throw new Error(`Budget API ${res.status}`);
  return (await res.json()) as T;
}

export type YearTotal = { year: number; lineItems: number; amount: number };
export type Program = {
  name: string;
  department: string;
  agencyId: string;
  amount: number;
};

export type NationalBudget = {
  latestYear: number;
  nationalTotals: YearTotal[];
  lucenaMatch: {
    programCount: number;
    totalAmount: number;
    topPrograms: Program[];
  };
};

type GaaNationalResponse = {
  data: Array<{ year: number; line_items: number; amount: number }>;
};
type GaaSearchResponse = {
  data: Array<{
    department_id: string;
    agency_id: string;
    name: string;
    department: string;
    years: Record<string, { count: number; amount: number }>;
  }>;
};

export async function getNationalBudget(): Promise<NationalBudget> {
  const year = new Date().getFullYear();
  const [totals, search] = await Promise.all([
    getJson<GaaNationalResponse>("/gaa"),
    getJson<GaaSearchResponse>(
      `/gaa/search?q=${encodeURIComponent("Lucena City")}&year=${year}&limit=100`,
    ),
  ]);

  const matched = search.data
    .map((row) => ({
      name: row.name,
      department: row.department,
      agencyId: row.agency_id,
      amount: row.years[String(year)]?.amount ?? 0,
    }))
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return {
    latestYear: year,
    nationalTotals: totals.data.map((row) => ({
      year: row.year,
      lineItems: row.line_items,
      amount: row.amount,
    })),
    lucenaMatch: {
      programCount: matched.length,
      totalAmount: matched.reduce((sum, row) => sum + row.amount, 0),
      topPrograms: matched.slice(0, 8),
    },
  };
}

export function formatPeso(value: number): string {
  return `₱${value.toLocaleString("en-PH", { maximumFractionDigits: 0 })}`;
}

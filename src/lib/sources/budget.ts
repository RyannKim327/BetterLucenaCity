import {
  DepartmentAmount,
  GaaNationalResponse,
  GaaSearchResponse,
  HgabGroup,
  HgabLucenaBudget,
  HgabProjectsResponse,
  LucenaBudgetData,
  LucenaGaaYear,
  NationalBudgetData,
  NepRegionBudget,
  NepRegionResponse,
} from "@/types/budget";
import { LUCENA, fetchJson } from "./shared";

const BASE_URL = "https://budget.bettergov.ph/api/v1";
const DATE = new Date()
const LATEST_YEAR = DATE.getFullYear();
const REVALIDATE_SECONDS = 3600;

export async function getNationalBudget(): Promise<NationalBudgetData> {
  const query = LUCENA.name;

  const [totals, search] = await Promise.all([
    fetchJson<GaaNationalResponse>(`${BASE_URL}/gaa`, REVALIDATE_SECONDS),
    fetchJson<GaaSearchResponse>(
      `${BASE_URL}/gaa/search?q=${encodeURIComponent(query)}&year=${LATEST_YEAR}&limit=100`,
      REVALIDATE_SECONDS
    ),

  ]);

  const matched = search.data
    .map((row) => ({
      name: row.name,
      departmentId: row.department_id,
      department: row.department,
      agencyId: row.agency_id,
      amount: row.years[String(LATEST_YEAR)]?.amount ?? 0,
    }))
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  return {
    source: "BetterGov.ph PH Budget Data API",
    attributionUrl: "https://budget.bettergov.ph/gaa",
    docsUrl: "https://budget.bettergov.ph/docs",
    query,
    latestYear: LATEST_YEAR,
    currency: "PHP",
    nationalTotals: totals.data.map((row) => ({
      year: row.year,
      lineItems: row.line_items,
      amount: row.amount,
    })),
    lucenaMatch: {
      programCount: matched.length,
      totalAmount: matched.reduce((sum, row) => sum + row.amount, 0),
      topPrograms: matched.slice(0, 5),
    },
  };
}

const LUCENA_REGION_CODE = "04";

/**
 * Budget data from the BetterGov.ph PH Budget Data API, selected for the
 * Lucena City locality:
 *  - GAA FY2020–2026 program families whose names mention "Lucena City"
 *  - FY2027 NEP Region IV-A (CALABARZON), the region Lucena City belongs to
 *  - FY2027 NEP vs House bill rows for DPWH projects named after Lucena City
 *
 * The API has no per-LGU endpoint, so locality selection is done by matching
 * the locality name in program/project titles and by region rollup.
 */
export async function getLucenaBudget(): Promise<LucenaBudgetData> {
  const query = LUCENA.name;
  const totals = await fetchJson<GaaNationalResponse>(`${BASE_URL}/gaa`, REVALIDATE_SECONDS);
  const years = [...totals.meta.years].sort((a, b) => a - b);
  const latestYear = years[years.length - 1];

  const regionPromise = fetchJson<NepRegionResponse>(
    `${BASE_URL}/nep/2027/rollups/region?code=${LUCENA_REGION_CODE}&by=department&limit=100`,
    REVALIDATE_SECONDS
  );
  const hgabPromise = fetchJson<HgabProjectsResponse>(
    `${BASE_URL}/hgab/2027/datasets/dpwh/projects?q=${encodeURIComponent(query)}&limit=200`,
    REVALIDATE_SECONDS
  );
  const yearPromises = years.map((year) =>
    fetchJson<GaaSearchResponse>(
      `${BASE_URL}/gaa/search?q=${encodeURIComponent(query)}&year=${year}&limit=100`,
      REVALIDATE_SECONDS
    )
  );

  const [region, hgab, ...yearSearches] = (await Promise.all([
    regionPromise,
    hgabPromise,
    ...yearPromises,
  ])) as [NepRegionResponse, HgabProjectsResponse, ...GaaSearchResponse[]];

  // GAA: one ranked search per fiscal year so each year's total includes every
  // matched program family funded that year (the search caps at 100 results).
  const gaaYears: LucenaGaaYear[] = years.map((year, index) => {
    const rows = yearSearches[index]?.data ?? [];
    let programCount = 0;
    let amount = 0;
    for (const row of rows) {
      const value = row.years[String(year)]?.amount ?? 0;
      if (value > 0) {
        programCount += 1;
        amount += value;
      }
    }
    return { year, programCount, amount };
  });

  const latestRows = yearSearches[years.indexOf(latestYear)]?.data ?? [];
  const latestPrograms = latestRows
    .map((row) => ({
      name: row.name,
      departmentId: row.department_id,
      department: row.department,
      agencyId: row.agency_id,
      amount: row.years[String(latestYear)]?.amount ?? 0,
    }))
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount);

  const departmentMap = new Map<string, DepartmentAmount>();
  for (const program of latestPrograms) {
    const key = program.departmentId || program.department;
    const entry = departmentMap.get(key) ?? {
      departmentId: program.departmentId,
      department: program.department,
      amount: 0,
    };
    entry.amount += program.amount;
    departmentMap.set(key, entry);
  }
  const departments = [...departmentMap.values()].sort((a, b) => b.amount - a.amount);

  // FY2027 NEP: the whole Region IV-A (CALABARZON) rollup, by department.
  const regionRows = region.data
    .filter((row) => row.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const regionAmount = regionRows.reduce((sum, row) => sum + row.amount, 0);
  const regionBase = regionRows.reduce((sum, row) => sum + row.base_amount, 0);
  const regionPct = regionBase > 0 ? ((regionAmount - regionBase) / regionBase) * 100 : null;

  const nepRegion: NepRegionBudget = {
    fiscalYear: region.meta.fiscal_year ?? 2027,
    regionCode: regionRows[0]?.code ?? LUCENA_REGION_CODE,
    regionName: regionRows[0]?.description ?? LUCENA.region,
    amount: regionAmount,
    baseAmount: regionBase,
    delta: regionAmount - regionBase,
    pct: regionPct,
    departments: regionRows.slice(0, 6).map((row) => ({
      departmentId: row.department_id,
      department: row.department,
      amount: row.amount,
      baseAmount: row.base_amount,
      delta: row.delta,
      pct: row.pct,
    })),
  };

  // FY2027 House bill vs NEP: project rows that name Lucena City.
  const groupMap = new Map<string, HgabGroup>();
  for (const row of hgab.data.rows) {
    const key = row.bridge_group ?? row.trace;
    const group = groupMap.get(key) ?? {
      key,
      label: row.group_label ?? row.status_label,
      rows: 0,
      nep: 0,
      house: 0,
    };
    group.rows += 1;
    group.nep += row.nep_php ?? 0;
    group.house += row.house_php ?? 0;
    groupMap.set(key, group);
  }

  const houseBill: HgabLucenaBudget = {
    fiscalYear: hgab.meta.fiscal_year ?? 2027,
    projectCount: hgab.data.total,
    nepTotal: hgab.data.sums.nep_php ?? 0,
    houseTotal: hgab.data.sums.hgab3_php ?? 0,
    groups: [...groupMap.values()].sort((a, b) => b.house - a.house),
    projects: [...hgab.data.rows]
      .sort((a, b) => (b.house_php ?? 0) - (a.house_php ?? 0))
      .slice(0, 8)
      .map((row) => ({
        title: row.title,
        statusLabel: row.status_label,
        groupLabel: row.group_label ?? row.status_label,
        held: row.held,
        nep: row.nep_php,
        house: row.house_php,
        delta: row.delta_php,
        url: row.url,
        pdfUrl: row.pdf_url?.hgab3 ?? row.pdf_url?.nep ?? null,
      })),
    notice: hgab.meta.notice ?? hgab.disclaimers?.[0]?.body ?? "",
    sourceUrl: "https://budget.bettergov.ph/hgab/2027/dpwh",
  };

  return {
    source: "BetterGov.ph PH Budget Data API",
    attributionUrl: "https://budget.bettergov.ph/gaa",
    docsUrl: "https://budget.bettergov.ph/docs",
    latestYear,
    currency: "PHP",
    locality: {
      name: LUCENA.name,
      province: LUCENA.province,
      region: LUCENA.region,
      regionCode: LUCENA_REGION_CODE,
    },
    gaa: {
      years: gaaYears,
      latestProgramCount: latestPrograms.length,
      latestTotal: latestPrograms.reduce((sum, row) => sum + row.amount, 0),
      latestPrograms: latestPrograms.slice(0, 8),
      departments,
    },
    nepRegion,
    houseBill,
  };
}

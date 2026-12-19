// INFO: Budget
export interface GaaYearTotal {
  year: number;
  lineItems: number;
  amount: number;
}

export interface BudgetProgram {
  name: string;
  departmentId: string;
  department: string;
  agencyId: string;
  amount: number;
}

export interface NationalBudgetData {
  source: string;
  attributionUrl: string;
  docsUrl: string;
  query: string;
  latestYear: number;
  currency: "PHP";
  nationalTotals: GaaYearTotal[];
  lucenaMatch: {
    programCount: number;
    totalAmount: number;
    topPrograms: BudgetProgram[];
  };
}

export interface GaaNationalResponse {
  meta: { dataset: string; years: number[]; currency: string; scale: string };
  data: Array<{ year: number; line_items: number; amount: number }>;
}

export interface GaaSearchResponse {
  meta: { dataset: string; years: number[]; query: string; year: number };
  data: Array<{
    department_id: string;
    agency_id: string;
    name: string;
    department: string;
    years: Record<string, { count: number; amount: number }>;
  }>;
}

// INFO: Lucena City budget page (GAA + FY2027 NEP / House bill, filtered by locality)
export interface LucenaGaaYear {
  year: number;
  programCount: number;
  amount: number;
}

export interface DepartmentAmount {
  departmentId?: string;
  department: string;
  amount: number;
  baseAmount?: number;
  delta?: number;
  pct?: number | null;
}

export interface NepRegionBudget {
  fiscalYear: number;
  regionCode: string;
  regionName: string;
  amount: number;
  baseAmount: number;
  delta: number;
  pct: number | null;
  departments: DepartmentAmount[];
}

export interface HgabGroup {
  key: string;
  label: string;
  rows: number;
  nep: number;
  house: number;
}

export interface HgabProjectRow {
  title: string;
  statusLabel: string;
  groupLabel: string;
  held: boolean;
  nep: number | null;
  house: number | null;
  delta: number | null;
  url: string;
  pdfUrl: string | null;
}

export interface HgabLucenaBudget {
  fiscalYear: number;
  projectCount: number;
  nepTotal: number;
  houseTotal: number;
  groups: HgabGroup[];
  projects: HgabProjectRow[];
  notice: string;
  sourceUrl: string;
}

export interface LucenaBudgetData {
  source: string;
  attributionUrl: string;
  docsUrl: string;
  latestYear: number;
  currency: "PHP";
  locality: {
    name: string;
    province: string;
    region: string;
    regionCode: string;
  };
  gaa: {
    years: LucenaGaaYear[];
    latestProgramCount: number;
    latestTotal: number;
    latestPrograms: BudgetProgram[];
    departments: DepartmentAmount[];
  };
  nepRegion: NepRegionBudget;
  houseBill: HgabLucenaBudget;
}

export interface NepRegionResponse {
  meta: { dataset: string; fiscal_year: number; baseline_year: number };
  data: Array<{
    department_id: string;
    department: string;
    code: string;
    description: string;
    count: number;
    amount: number;
    base_amount: number;
    delta: number;
    pct: number | null;
  }>;
}

export interface HgabProjectsResponse {
  meta: { dataset: string; fiscal_year: number; notice?: string };
  disclaimers?: Array<{ id: string; title: string; body: string; url: string }>;
  data: {
    total: number;
    sums: {
      nep_php: number | null;
      hgab2_php: number | null;
      hgab3_php: number | null;
      api_php: number | null;
      not_additive_across_versions: boolean;
    };
    rows: Array<{
      title: string;
      trace: string;
      status_label: string;
      bridge_group?: string;
      group_label?: string;
      held: boolean;
      nep_php: number | null;
      house_php: number | null;
      delta_php: number | null;
      url: string;
      pdf_url?: Record<string, string | null> | null;
    }>;
  };
}

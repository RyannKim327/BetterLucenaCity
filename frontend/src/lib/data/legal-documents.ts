export const LEGAL_DOC_TYPES = [
  { id: "national_law", label: "National Law" },
  { id: "city_ordinance", label: "City Ordinance" },
  { id: "city_resolution", label: "City Resolution" },
  { id: "executive_order", label: "Executive Order" },
  { id: "memorandum", label: "Memorandum" },
] as const;

export type LegalDocType = (typeof LEGAL_DOC_TYPES)[number]["id"];

export interface LegalDocument {
  id: string;
  type: LegalDocType;
  number: string;
  title: string;
  content?: string;
  date: string | null;
  summary: string;
  sourceUrl?: string;
  sourceName?: string;
}

export const legalDocuments: LegalDocument[] = [
  {
    id: "ra-3271-charter",
    type: "national_law",
    number: "Republic Act No. 3271",
    title: "Charter of the City of Lucena",
    date: "1961-06-17",
    summary:
      "An Act Creating the City of Lucena. Lapsed into law on June 17, 1961; the city was formally inaugurated on August 20, 1961, now celebrated annually as Araw ng Lucena.",
    sourceUrl: "https://lawphil.net/statutes/repacts/ra1961/ra_3271_1961.html",
    sourceName: "LawPhil Project",
  },
  {
    id: "ra-7160-lgc",
    type: "national_law",
    number: "Republic Act No. 7160",
    title: "Local Government Code of 1991",
    date: "1991-10-10",
    summary:
      "The framework law for all LGUs. Lucena was declared a highly urbanized city effective July 1, 1991, gaining administrative independence from the Province of Quezon while remaining part of its legislative district.",
    sourceUrl: "https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html",
    sourceName: "LawPhil Project",
  },
  {
    id: "proc-34-2022-araw-ng-lucena",
    type: "national_law",
    number: "Proclamation No. 34, s. 2022",
    title: "Special (Non-Working) Day in the City of Lucena, August 20, 2022",
    date: "2022-08-08",
    summary:
      "Declared August 20, 2022 a special non-working day in Lucena City for the celebration of its 61st Charter Anniversary (Araw ng Lucena), citing the city's creation under RA 3271 dated June 17, 1961.",
    sourceUrl: "https://lawphil.net/executive/proc/proc2022/proc_34_2022.html",
    sourceName: "LawPhil Project",
  },
  {
    id: "ord-2915-traffic-rerouting",
    type: "city_ordinance",
    number: "City Ordinance No. 2915",
    title:
      "An Ordinance Authorizing the City Mayor to Promulgate and Execute on an Experimental Basis a Traffic Rerouting Scheme in Lucena City",
    date: "2026-01-15",
    summary:
      "Institutes a three-month experimental traffic rerouting scheme effective February 2, 2026. It designates one-way routes and looped patterns for tricycles and public utility jeepneys through inner streets and prescribes graduated penalties for violations.",
    sourceUrl: "https://www.sentineltimes.net/2026/01/lucena-city-oks-ordinance-for.html",
    sourceName: "Sentinel Times Quezon",
  },
  {
    id: "ord-lucena-animal-code",
    type: "city_ordinance",
    number: "Legislative Proposal No. 20-02-274",
    title: "Lucena City Animal Code",
    date: null,
    summary:
      "A proposed ordinance establishing the Lucena City Animal Code, designed to promote animal welfare, responsible pet ownership, and care for animals in the city. Subject of a public hearing by the Committee on Laws, Rules and Human Rights on May 14, 2026.",
    sourceUrl: "https://www.govserv.org/PH/Lucena/102387802658046/Sangguniang-Panlungsod---Lucena-City",
    sourceName: "Sangguniang Panlungsod - Lucena City",
  },
  {
    id: "res-phivolcs-gps-moa",
    type: "city_resolution",
    number: "Legislative Proposal No. 20-05-348",
    title:
      "A Resolution Authorizing the City Mayor to Enter Into a Memorandum of Agreement with PHIVOLCS for a Continuous GPS Receiver",
    date: null,
    summary:
      "Authorizes the City Mayor to enter into a MOA with PHIVOLCS for the installation and maintenance of a continuous GPS receiver to support monitoring of ground movement within a 50-kilometer radius.",
    sourceUrl: "https://www.govserv.org/PH/Lucena/102387802658046/Sangguniang-Panlungsod---Lucena-City",
    sourceName: "Sangguniang Panlungsod - Lucena City",
  },
  {
    id: "res-meralco-right-of-way",
    type: "city_resolution",
    number: "Legislative Proposals No. 20-05-352 & 20-05-353",
    title: "Resolutions Authorizing Grant of Right of Way to Meralco over City Properties",
    date: null,
    summary:
      "Authorizes the City Mayor to enter into a Grant of Right of Way with Meralco over portions of city-owned property located at Barangay Marketview, supporting power infrastructure serving the city.",
    sourceUrl: "https://www.govserv.org/PH/Lucena/102387802658046/Sangguniang-Panlungsod---Lucena-City",
    sourceName: "Sangguniang Panlungsod - Lucena City",
  },
];

export const legalDisclaimer =
  "City-level entries below are compiled from official public records and published session reports of the Sangguniang Panlungsod of Lucena. National laws listed are verifiable public statutes.";

export const fdpSections = [
  {
    title: "1. Mandatory Disclosure",
    body: "In compliance with DILG Memorandum Circular 2010-83 (Full Disclosure Policy) and the Local Government Code of 1991, the City Government of Lucena publishes its annual budget, supplemental appropriations, statements of income and expenditure, and procurement information for public viewing.",
  },
  {
    title: "2. Local Budget",
    body: "Approved budgets, appropriation ordinances, and quarterly reports are made available so that any Lucenahin can see how public funds are allocated and spent.",
  },
  {
    title: "3. Procurement",
    body: "Bidding notices, awarded contracts, and supplier information are published so residents can track public spending and verify that procurement follows the law.",
  },
  {
    title: "4. Public Access",
    body: "These documents are meant to be freely accessible. If a required document is missing or outdated, report it through the portal so volunteers can follow up with the appropriate city office.",
  },
];

export function isLegalDocType(value: string): value is LegalDocType {
  return LEGAL_DOC_TYPES.some((t) => t.id === value);
}

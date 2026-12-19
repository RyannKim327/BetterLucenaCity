import { formatPeso } from "@/lib/functions";
import { getLucenaBudget } from "@/lib/sources/budget";
import type { LucenaBudgetData } from "@/types/budget";

function formatPct(pct: number | null | undefined) {
  if (pct == null) return "—";
  return `${pct > 0 ? "+" : ""}${pct.toFixed(1)}%`;
}

function formatDelta(value: number) {
  if (value === 0) return formatPeso(0);
  return `${value > 0 ? "+" : "−"}${formatPeso(Math.abs(value))}`;
}

function Unavailable() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="text-on-surface-variant">
        Budget data is temporarily unavailable. Please try again later.
      </p>
    </section>
  );
}

function SummaryCard({
  label,
  value,
  detail,
  note,
}: {
  label: string;
  value: string;
  detail: string;
  note?: string;
}) {
  return (
    <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-5 shadow-elevation-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">{label}</p>
      <p className="mt-3 text-2xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-on-surface-variant">{detail}</p>
      {note && <p className="mt-2 text-xs font-medium text-secondary">{note}</p>}
    </div>
  );
}

export async function LucenaBudgetSection() {
  let data: LucenaBudgetData;
  try {
    data = await getLucenaBudget();
  } catch {
    return <Unavailable />;
  }

  const { gaa, nepRegion, houseBill } = data;
  const maxYearAmount = Math.max(...gaa.years.map((year) => year.amount), 1);
  const yearsDesc = [...gaa.years].sort((a, b) => b.year - a.year);
  const maxProgramAmount = Math.max(...gaa.latestPrograms.map((program) => program.amount), 1);
  const regionLabel = nepRegion.regionName.replace("IVA", "IV-A").replace(" - ", " · ");

  return (
    <section
      aria-labelledby="lucena-budget-heading"
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      <div className="flex flex-wrap items-center gap-3 rounded-card border border-outline-variant/40 bg-surface-container-low p-4 shadow-elevation-1">
        <span className="rounded-full bg-primary-container px-3 py-1 text-xs font-medium text-on-primary-container">
          Locality
        </span>
        <span className="text-sm font-semibold">
          {data.locality.name}, {data.locality.province}
        </span>
        <span className="text-xs text-on-surface-variant">
          {data.locality.region} · CALABARZON
        </span>
        <span className="text-xs text-on-surface-variant">
          National budget figures selected for this locality.
        </span>
      </div>

      <h2 id="lucena-budget-heading" className="mt-10 text-2xl font-semibold tracking-tight">
        National budget for Lucena City
      </h2>
      <p className="mt-1 max-w-3xl text-on-surface-variant">
        Enacted General Appropriations Act (GAA) programs that name Lucena City, plus the FY
        {houseBill.fiscalYear} National Expenditure Program and House bill for DPWH projects in the
        city — live from the BetterGov.ph PH Budget Data API.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <SummaryCard
          label={`FY${data.latestYear} enacted · GAA`}
          value={formatPeso(gaa.latestTotal)}
          detail={`${gaa.latestProgramCount} program line${gaa.latestProgramCount === 1 ? "" : "s"} naming Lucena City`}
        />
        <SummaryCard
          label={`FY${houseBill.fiscalYear} proposed · NEP`}
          value={formatPeso(houseBill.nepTotal)}
          detail={`Lucena City DPWH projects in the President's proposal`}
        />
        <SummaryCard
          label={`FY${houseBill.fiscalYear} House bill`}
          value={formatPeso(houseBill.houseTotal)}
          detail={`${houseBill.projectCount} Lucena City DPWH projects at third reading`}
          note={`Difference vs NEP: ${formatDelta(houseBill.houseTotal - houseBill.nepTotal)}`}
        />
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-2">
        <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-5 shadow-elevation-1">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
            Enacted appropriations, FY{yearsDesc[yearsDesc.length - 1]?.year}–FY{data.latestYear}
          </h3>
          <ul className="mt-4 space-y-3">
            {yearsDesc.map((year) => (
              <li key={year.year} className="text-sm">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{year.year}</span>
                  <span className="tabular-nums text-on-surface-variant">
                    {formatPeso(year.amount)}
                  </span>
                </span>
                <span
                  aria-hidden
                  className="mt-1 block h-1.5 rounded-full bg-primary/80"
                  style={{ width: `${Math.max((year.amount / maxYearAmount) * 100, 2)}%` }}
                />
                <span className="mt-1 block text-xs text-on-surface-variant">
                  {year.programCount} program line{year.programCount === 1 ? "" : "s"}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-on-surface-variant">
            Counts GAA program families whose names mention Lucena City. Programs not named after
            the city (for example, ones named after a district office) are not included; this is not
            the city government&apos;s own budget.
          </p>
        </div>

        <div className="rounded-card border border-outline-variant/40 bg-surface-container-low p-5 shadow-elevation-1">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
            Top programs for Lucena City · FY{data.latestYear}
          </h3>
          {gaa.latestPrograms.length === 0 ? (
            <p className="mt-4 text-sm text-on-surface-variant">
              No GAA program names Lucena City in this fiscal year.
            </p>
          ) : (
            <ul className="mt-4 space-y-4">
              {gaa.latestPrograms.map((program) => (
                <li key={`${program.agencyId}-${program.name}`} className="text-sm">
                  <span className="line-clamp-2 font-medium">{program.name}</span>
                  <span className="mt-1 flex items-baseline justify-between gap-3 text-xs text-on-surface-variant">
                    <span className="line-clamp-1">{program.department}</span>
                    <span className="shrink-0 tabular-nums font-medium text-on-surface">
                      {formatPeso(program.amount)}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="mt-1 block h-1 rounded-full bg-secondary/80"
                    style={{ width: `${Math.max((program.amount / maxProgramAmount) * 100, 2)}%` }}
                  />
                </li>
              ))}
            </ul>
          )}
          {gaa.departments.length > 0 && (
            <ul className="mt-5 space-y-2 border-t border-outline-variant/40 pt-4 text-xs">
              {gaa.departments.map((department) => (
                <li
                  key={department.departmentId ?? department.department}
                  className="flex items-baseline justify-between gap-3"
                >
                  <span className="text-on-surface-variant">{department.department}</span>
                  <span className="shrink-0 font-medium tabular-nums">
                    {formatPeso(department.amount)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-10 rounded-card border border-outline-variant/40 bg-surface-container-low p-5 shadow-elevation-1">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
            FY{houseBill.fiscalYear} National Expenditure Program vs House bill · Lucena City projects
          </h3>
          <span className="rounded-full bg-secondary-container px-3 py-1 text-xs font-medium text-on-secondary-container">
            {houseBill.projectCount} projects
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-on-surface-variant">
          The NEP is the President&apos;s proposal; the House bill is the House version. The two are
          versions of one budget — compare them, never add them. Rows found in one version only are
          insertion/deletion candidates, not findings.
        </p>

        <div className="mt-4 overflow-x-auto rounded-xl border border-outline-variant/40">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="bg-surface-container">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Comparison
                </th>
                <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Projects
                </th>
                <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  NEP
                </th>
                <th className="px-3 py-2 text-right text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  House bill
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/20">
              {houseBill.groups.map((group) => (
                <tr key={group.key}>
                  <td className="px-3 py-2">{group.label}</td>
                  <td className="px-3 py-2 text-right tabular-nums text-on-surface-variant">
                    {group.rows}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-on-surface-variant">
                    {formatPeso(group.nep)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatPeso(group.house)}</td>
                </tr>
              ))}
              <tr className="bg-surface-container font-medium">
                <td className="px-3 py-2">Total</td>
                <td className="px-3 py-2 text-right tabular-nums">{houseBill.projectCount}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatPeso(houseBill.nepTotal)}</td>
                <td className="px-3 py-2 text-right tabular-nums">{formatPeso(houseBill.houseTotal)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h4 className="mt-6 text-sm font-semibold">Largest Lucena City projects in the House bill</h4>
        <ul className="mt-3 divide-y divide-outline-variant/20">
          {houseBill.projects.map((project) => (
            <li key={`${project.url}-${project.title}`} className="py-3 text-sm">
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="font-medium hover:text-primary hover:underline"
              >
                {project.title}
              </a>
              <span className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-on-surface-variant">
                <span>{project.statusLabel}</span>
                <span>
                  NEP {project.nep == null ? "—" : formatPeso(project.nep)}
                </span>
                <span>
                  House {project.house == null ? "—" : formatPeso(project.house)}
                </span>
                {project.delta != null && project.delta !== 0 && (
                  <span className="font-medium text-on-surface">
                    Change {formatDelta(project.delta)}
                  </span>
                )}
                {project.held && <span className="text-secondary">Possible match — unconfirmed</span>}
                {project.pdfUrl && (
                  <a
                    href={project.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-primary"
                  >
                    Source PDF
                  </a>
                )}
              </span>
            </li>
          ))}
        </ul>

        {houseBill.notice && (
          <p className="mt-4 rounded-xl bg-surface-container px-4 py-3 text-xs leading-relaxed text-on-surface-variant">
            {houseBill.notice}
          </p>
        )}
      </div>

      <div className="mt-10 rounded-card border border-outline-variant/40 bg-surface-container-low p-5 shadow-elevation-1">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-on-surface-variant">
          FY{nepRegion.fiscalYear} proposed budget · {regionLabel}
        </h3>
        <p className="mt-2 max-w-3xl text-xs leading-relaxed text-on-surface-variant">
          Regional context only: Region IV-A covers all of CALABARZON, not just Lucena City.
          Compare with the FY{nepRegion.fiscalYear - 1} GAA baseline.
        </p>
        <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <span className="text-2xl font-semibold tabular-nums">{formatPeso(nepRegion.amount)}</span>
          <span className="text-sm text-on-surface-variant">
            {formatDelta(nepRegion.delta)} ({formatPct(nepRegion.pct)}) vs {formatPeso(nepRegion.baseAmount)}
          </span>
        </div>
        <ul className="mt-4 space-y-2 border-t border-outline-variant/40 pt-4 text-sm">
          {nepRegion.departments.map((department) => (
            <li
              key={department.departmentId ?? department.department}
              className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1"
            >
              <span>{department.department}</span>
              <span className="flex items-baseline gap-3 text-xs text-on-surface-variant">
                <span className="tabular-nums font-medium text-on-surface">
                  {formatPeso(department.amount)}
                </span>
                <span className="w-16 text-right tabular-nums">{formatPct(department.pct)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-on-surface-variant">
        Source:{" "}
        <a
          href={data.docsUrl}
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-primary"
        >
          BetterGov.ph PH Budget Data API
        </a>{" "}
        · GAA FY2020–{data.latestYear} · FY{houseBill.fiscalYear} NEP and House bill · Figures are
        exact Philippine pesos. Not an official government channel; verify against official DBM and
        congressional documents before citing in formal work.
      </p>
    </section>
  );
}

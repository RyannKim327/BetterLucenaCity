# Contributing Guide

Salamat sa pag-contribute! This guide covers everything you need to help build the BetterGov.ph portal for Lucena City — **whether you code or not.**

## About the Project

BetterLucenaCity is a community-driven platform that makes Lucena City's government information and public services more accessible, transparent, and easy to navigate.

> **Contributing is not just about code.** The backbone of this portal is trustworthy public information.
> We need residents, students, researchers, and civil servants who can **gather, verify, validate, and share** data — just as much as developers who build features.
> In the spirit of _bayanihan_ and _malasakit_, every verified fact counts.

## Ways to Contribute

Anyone is welcome to contribute — no technical background required. Here are the main pathways:

### 1. Code

New features, bug fixes, performance improvements, and integrations with public APIs.

### 2. Data Gathering & Research

- Collect public information about LGU services, fees, office locations, hotlines, ordinances, and city programs.
- Identify public data sources worth integrating (national budget, DPWH projects, weather, disaster risk, etc.).
- Share local knowledge that can be cross-checked against official records.

### 3. Data Verification & Validation

- Double-check existing service details, hotline numbers, addresses, officials' names, and requirements against official sources.
- Flag outdated or incorrect information with the correct value **and its source**.
- Review community-submitted reports for accuracy before they are published.

### 4. Transparency Reports

- Submit reports, documents, or datasets related to Lucena City governance — e.g., budget allocations, project status, procurement notices, ordinances, program announcements.
- Help transcribe or summarize scanned ordinances, meeting minutes, and official notices into searchable content.
- Anyone may share a report — **it must be valid, come from a reliable source, and include supporting documents whenever possible** (see guidelines below).

### 5. Design

Accessibility audits, UI polish following our Material Design 3 system, and usability testing with real residents.

### 6. Content & Translation

Bilingual copy (English/Tagalog), documentation, proofreading, and plain-language summaries so information is understandable for everyone.

## Contributing Data & Reports (No Code Needed)

You don't need to fork the repo or write code to make an impact. Transparency grows when more eyes help keep information honest and up-to-date.

### How to share information

All data sharing happens **on the website itself** at **`/contribute`** (requires sign-in). **Please do not create a public GitHub Issue for data submissions** — the website's private discussion protects your privacy and prevents the mental-health strain of public scrutiny, harassment, or doxxing.

- **For small updates or reports:** Use `/contribute` and choose the appropriate category. Fill in title, details, source link, and attach or link supporting documents.
- **For larger datasets or ongoing research:** Use `/contribute` with category _Report / Document_. Large files are handled entirely in a **private platform discussion** (Source ↔ Validator ↔ Head Maintainer) before any publish — see workflow below. Do not post datasets as GitHub Issues.
- **For data corrections:** Use `/contribute` with category _Data Verification / Correction_. Corrections always trigger a **private three-way discussion** on the website between the Source (you), the Data Validators (at least three), and the Head Maintainer (administrator) so context and evidence stay contained and respectful.

> **Why not GitHub Issues for data?** GitHub Issues are public and indexable. Hosting sensitive corrections and datasets on the website keeps contributor identities and deliberations visible only to the Source, the Validator, and the Head Maintainer — preserving privacy, reducing anxiety from public call-outs, and keeping the focus on facts rather than personalities.

### What we require for every data/report contribution

1.  **Valid and reliable source** — the information must come from an origin we can verify. Preferred sources include:
    - Official LGU channels: `lucena.gov.ph`, City Hall postings, official Facebook pages of Lucena LGU offices
    - National government portals: DBM, DPWH, PSA, DILG, Comelec, Official Gazette
    - Published ordinances/resolutions, FOI responses, COA audit reports
    - Reputable news outlets _with_ attribution to primary documents (secondary sources alone are not sufficient for publication without the primary reference)
2.  **Supporting documents whenever possible** — please link or describe attachments such as:
    - Direct URL to the ordinance, memo, advisory, PDF, or dataset
    - Photo/scan of the official posting (with date and venue visible)
    - Screenshot of the LGU bulletin or social media post (include the post URL)
    - Document reference number, date issued, and issuing office

    > If you cannot share the file directly, tell us _how_ we can obtain or verify it. Submissions without any verifiable reference will be held for review and not published until validated.

3.  **Factual, non-partisan, and privacy-respecting** — no campaign material or endorsements, no personal opinions, no sensitive personal data (IDs, private addresses, contact numbers of private citizens). Redact private details before submitting.

### What happens after you submit?

**For routine reports** (e.g., a single announcement or hotline update), a **Data Validator** reviews the source + supporting document, cross-references with existing records, and — if valid — publishes with attribution (source name + URL). If more proof is needed we follow up via the contribution thread. Accuracy over speed.

**For data corrections and larger datasets — three-way discussion on the platform:**

Larger or higher-risk contributions (correcting already-published data, multi-row datasets, budget tables, or collections of scanned ordinances) are **never approved one-way**. The website itself hosts a **transparent discussion between three parties**:

1.  **Source (you, the submitter)** — who provided the data, the reliable source, and the supporting documents.
2.  **Data Validator** — who has research knowledge to trace primary sources, check reference numbers/seals/dates, and cross-reference to prevent false information. Validators must be strictly non-partisan and must not cherry-pick data by political party.
3.  **Head Maintainer (website administrator)** — the final arbiter who moderates the discussion, enforces data-accuracy and non-partisan rules, and approves publication or rejection.

**Workflow:**

1. You submit via `/contribute` on the website (even for very large files — use the supporting-document link field for drive/portal URLs). The submission becomes a **private discussion thread visible only to you, the Validators, and the Head Maintainer** — not a public GitHub Issue.
2. A Data Validator is assigned, checks authenticity, currency, and completeness, and posts questions or requests for additional supporting documents **directly in that private thread**.
3. You (the Source) reply in the same thread — clarifying context, adding a clearer photo, reference number, or primary URL. The discussion stays on-platform for auditability and privacy.
4. The Validator posts a recommendation (approve / request revision / reject with reason) in-thread after cross-checking.
5. The **Head Maintainer reviews the full private thread** — source evidence + validator analysis — and makes the final decision: publish (with attribution), return for revision, or reject (with a written, non-partisan justification). All decisions and attachments remain linked from the thread for future corrections, still without exposing the thread as a public issue.

> This three-way, **website-private** model prevents quiet edits, protects against false information, **protects contributor privacy, and shields contributors from the mental-health impacts of public shaming or political pile-ons**, while ensuring no single party or preference decides what gets published. Even after publication, anyone may open a **private correction discussion** under the same model — the original thread stays linked as provenance without ever becoming a public GitHub Issue.

> **Tip for students & researchers:** Even one verified correction — e.g., confirming a hotline's operating hours with a photo of the office signage and the city website link — is a meaningful contribution and will be credited.

### Create an account — Data Gathering & Validator roles

Everyone starts by **registering / signing in** at [`/contribute`](/contribute) (Google or GitHub via Supabase Auth). On first sign-in a profile row is created in `users`. You can then request a community role:

- **Data Collaborator** — for residents who regularly gather public information, submit reports, or transcribe ordinances. No formal credentials needed; reliability and accurate sourcing are the core requirements. **Strictly non-partisan** — collaborators must gather and submit all verifiable public-interest data equally regardless of party/family/candidate; cherry-picking, hiding, or spinning data by political affiliation is not allowed and is grounds for removal.
- **Data Validator** — for members who **review and approve** community submissions before publication. Because validators are gatekeepers against false information, they must meet higher criteria:

> **Data Validator requirements — please read before requesting the role:**
>
> 1. **Research literacy** — know how to trace a primary source, check document authenticity (reference number, issuing office, date, seal/signature), cross-reference across at least two independent sources, and spot AI-generated or altered documents. You should be comfortable with FOI requests, COA/DBM/DPWH portals, and the Official Gazette/LGU bulletin workflow.
> 2. **Fact-checking discipline** — verify currency (is the ordinance still in force?), completeness (are fees/pages missing?), and context (does the memo apply city-wide?). Never approve based on a headline, cropped screenshot, or secondary summary alone — ask for the full supporting document.
> 3. **Strictly non-partisan** — validators must **not be politically biased and must not selectively curate information to favor or disfavor any political party, family, or candidate.** All verifiable, public-interest reports are treated equally, whether they praise or criticize the current administration. Hiding, cherry-picking, or spinning data by party is grounds for removal.
> 4. **No conflicts of interest** — disclose any affiliation with an LGU office, contractor, or campaign. If you authored or are the subject of a report, recuse yourself from validating it.
> 5. **Commitment to correction** — validators must be willing to revert a published entry when new primary evidence shows it was wrong, with a transparent correction note.

To request a role, sign in, then **pick on `/contribute`** from `SELF_SELECT_ROLES` (`Data Collaborator`, `Data Validator`, `Tester`) — your request is stored as `user_type` + `approved=false` pending. For `Maintainer` elevation (e.g., `Tester → Maintainer`), a **Head Maintainer must use the Admin dashboard** (`/admin/users` → Change role dropdown + Update). Head Maintainer assignment is never exposed in the UI and is blocked by API (`POST /api/admin/change-role`) and DB trigger `enforce_restricted` — it must be done manually via Supabase Studio if bootstrapping the first admin.

### User Management, Restriction & Role Governance (Admin vs Maintainer)

The platform enforces a **least-privilege moderation model** backed by RLS + triggers + `CheckPermission()`.

| Area          | Head Maintainer (`/admin`)                                                                                                                                                                  | Maintainer (`/maintainer`)                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Dashboard nav | `DashboardNav` tabs: **Pending** (`/admin`) + **Users** (`/admin/users`)                                                                                                                    | **Pending** (`/maintainer`) + **Users** (`/maintainer/users`)                                    |
| Search        | `GET /api/admin/users?q=` — searches `username`/`email` (ILIKE), 200 limit                                                                                                                  | `GET /api/maintainer/users?q=` — same, but **Head Maintainers are filtered out** server + client |
| Restrict      | `POST /api/admin/restrict` `{id, restricted:true}` — amber `Modal` verification (target card + “revoke all permissions” warning) → `users.restricted=true` → `CheckPermission` denies `ALL` | `POST /api/maintainer/restrict` — restrict **only** (same Modal). Unrestrict attempts → `403`    |
| Unrestrict    | `POST /api/admin/restrict` `{id, restricted:false}` — Modal “Unrestrict user?”                                                                                                              | **Blocked** — must contact Head Maintainer; DB trigger `is_head_maintainer()` enforces           |
| Change role   | `POST /api/admin/change-role` — allowed `Maintainer`, `Data Collaborator`, `Data Validator`, `Tester` via dropdown. Head Maintainer protected (cannot assign or change Head).               | No UI                                                                                            |
| Safeguards    | No self-restrict/self-role-change; RLS `is_maintainer()` / `is_head_maintainer()`; triggers raise `42501` on violation; Modal requires explicit Confirm                                     | Same + cannot restrict Head Maintainers                                                          |

**Verification flow:** Clicking **Restrict** / **Unrestrict** opens `src/components/ui/modal.tsx` (backdrop, Esc close). The modal shows an amber alert (`AlertTriangle`), target user card (username/email/ID), consequence text, and **Cancel** vs **Confirm Restrict/Unrestrict** buttons (with `Loader2` while `acting`). The action is re-validated server-side (permission + target exists + self-check) and at DB level (`enforce_restricted`).

Maintainers assign roles via the `user_type` enum (`Data Collaborator`, `Data Validator`, `Tester`, `Maintainer`, `Head Maintainer`). Self-elevation is blocked by `enforce_approved` trigger. Roles can be expanded as the community grows.

### Privacy & Public Credit — Username and Email

- **We use `username` for privacy.** Inside the app and in any public credit, you are identified by your chosen `username` (from `users.username`), not your legal name. This limits exposure while still letting the community give credit.
- **Public credit is opt-in/opt-out.** When your contribution is validated and published, you may choose whether your `username` appears publicly on **`/contributors`** to acknowledge those who help maintain the platform. If you prefer not to be listed, you can remain private — your contribution still counts, but only the Head Maintainer and assigned Validator see your identity in the private thread. You can change this preference from your profile.
- **Email is never public.** The email you sign in with is **not displayed anywhere** (not on `/contributors`, not in threads, not to validators). It is used **only to send system notifications** about your submissions (e.g., “received,” “needs more documents,” “published”) **via the Head Maintainer’s email account**. As of now, only the Head Maintainer’s account sends these notifications — **validators do not email contributors directly**; all validator-to-source communication stays in the private on-website discussion. No marketing or unrelated emails are sent.

### Reporting Harassment — RA 11313 (Anti-Bastos Law) via `/report`

This project enforces **RA 11313 (Safe Spaces Act / Anti-Bastos Law)** and our [Code of Conduct](CODE_OF_CONDUCT.md). We **must not disgrace, demean, or judge people** for who they are — regardless of gender, identity, appearance, beliefs, or background. Everyone must work **professionally and ethically**.

**If you feel harassed by another contributor (including a validator or maintainer):**

- **Do not post a public GitHub Issue.** Instead, file a report via the website at **`/report`** (available from the header/help links while signed in).
- **Include screenshot or proof** (image, thread export, link, timestamp) of the harassment so it can be investigated fairly. Reports without evidence are still received but may take longer to resolve.
- Your report is **private** — visible only to Head Maintainers / Project Administrators acting as investigators, not to the public or to the accused.

**Investigation & ethics:**

- Head Maintainers and Project Administrators **must be non-biased** and **investigate before judging**. We review the private thread, evidence, and statements from both sides without favoring any political party, seniority, or validator status.
- We uphold professional, ethical conduct and respect the privacy and dignity of both reporter and respondent.

**Consequences & legal use:**

- Depending on findings, sanctions range from warning to **disqualification from the contributor role or permanent ban from the system** (see Code of Conduct _Enforcement Guidelines_).
- If you wish to pursue a legal case under RA 11313, the platform **may provide the report and relevant private thread records as evidence** with proper consent/legal process. This is disclosed for transparency.
- Retaliation for good-faith reporting is itself a violation.

This reporting duty is part of both the **Code of Conduct** and **Contribution Policy**.

## Getting Started

1. Fork the repository and clone your fork:

   ```bash
   git clone https://github.com/<your-username>/BetterLucenaCity.git
   cd BetterLucenaCity
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Before opening a pull request, verify your changes:

   ```bash
   npm run lint
   npm run build
   ```

## Database & Roles — Quick Reference (Mermaid)

```mermaid
erDiagram
    auth_users ||--|| users : "FK id"
    users ||--o{ discussion : "user_id"
    users ||--o{ discussion_comments : "user_id"
    users ||--o{ discussion : "approved_by / archive_by"
    users {
        uuid id PK
        varchar email UK
        varchar username UK
        varchar first_name
        varchar last_name
        text avatar_url
        enum user_type
        boolean approved
        boolean restricted
        boolean show_contributor
        boolean show_picture
        timestamptz date_added
    }
    discussion {
        uuid id PK
        uuid user_id FK
        varchar title
        text content
        jsonb data_source
        uuid approved_by FK
        uuid archive_by FK
    }
```

- `CheckPermission()` (`src/lib/roles.ts`) denies if `restricted=true` or `approved≠true`, then checks `roles[user_type]` map (Head Maintainer = `ALL`).
- RLS: `is_maintainer()` (Head/Maintainer + approved) can update any profile; `is_head_maintainer()` controls unrestrict & Head role assignment via `enforce_restricted` trigger.

## Project Structure

```
src/
  app/
    api/
      admin/pending, approve, users, restrict, change-role
      maintainer/users, restrict
      budget/national, local | dpwh/projects | earthquakes | geography/boundary | legal/documents | weather | announcements | discussion
    (admin)/admin/layout.tsx + DashboardNav + page.tsx + users/page.tsx
    (maintainer)/maintainer/layout.tsx + DashboardNav + page.tsx + users/page.tsx
    (contribute)/contribute | (discussion)/discussion | announcements | contact | contributors | legal | services | transparency | barangays | report
  components/
    admin/pending-list.tsx, user-management.tsx (search + restrict Modal + role change), dashboard-nav.tsx
    layout/header, footer, profile-menu | live | map | sections | theme | transparency | ui/Card, Button, Modal
  lib/roles.ts, role-options.ts, supabase/*, sources/*, data/*
  types/
supabase/migrations/  # users schema, RLS (is_maintainer), enforce_approved, enforce_restricted (is_head_maintainer), discussion, ordinances, announcements
```

## Ground Rules

### Code Style

- Server Components by default; use Client Components only when interactivity requires it
- No heavy component libraries — prefer composable Tailwind utilities
- Use the design tokens in `src/app/globals.css` (colors, elevation shadows) instead of hardcoding values
- TypeScript strict mode must pass; no `any`

### Data Accuracy & Transparency

This is a government-facing project, so **accuracy and verifiability matter above all:**

- **Never invent official data.** Hotlines, addresses, officials' names, fees, and budget figures must come from verified sources. Use clearly marked placeholders when real values are unavailable.
- **Cite sources and keep supporting documents.** Every data edit or report must list its source name and URL. Link the primary document (PDF, ordinance, LGU post, dataset) or describe where it can be verified. If you gathered data in person (e.g., photographed a bulletin board), include the photo, date, and location.
- **Verify before you publish.** Cross-check against at least one official or primary source. If you are _validating_ someone else's submission, confirm the document authenticity (reference number, issuing office, date) before approving.
- **Attribute upstream feeds.** When adding external data integrations, include the source name and attribution URL in the response payload.
- **Cache responsibly.** Upstream fetches should use `next: { revalidate }` so we don't hammer public government APIs.

### Civic Values

- **Non-partisan and unbiased validation:** no campaign material, no endorsements, and **no selective reporting by political party.** Validators in particular must publish all verifiable public-interest data equally — we never suppress a valid report because it reflects poorly (or well) on a party, nor prioritize data that benefits one. See _Data Validator requirements_ above.
- Accessible: semantic HTML, keyboard navigation, sufficient contrast
- Bilingual-friendly: English and Filipino are both welcome in UI copy
- **Research-first:** especially for validators, prevention of false information comes before speed. When in doubt, ask for another source — don't guess.

## AI-Assisted Development Policy

BetterLucenaCity prioritizes **human-led development** for its Rust backend. The project aims to minimize reliance on Agentic AI so that backend behavior remains understandable, predictable, secure, and accountable.

This policy applies to Rust backend code, including API handlers, business logic, authentication and authorization, database access, background jobs, and other server-side operations.

### What is allowed

- AI tools may be used as optional assistants for explanations, documentation, brainstorming, test ideas, and debugging suggestions.
- Contributors may use AI-generated suggestions, but must understand, verify, and take responsibility for every line they submit.
- AI-assisted code must receive the same review, testing, and security checks as any other contribution.

### What is not allowed

- Do not rely on autonomous AI agents to independently design, modify, approve, merge, deploy, or operate critical backend functionality.
- Do not allow an AI agent to execute database changes, access production systems, change permissions, or perform administrative actions without explicit human authorization and review.
- Do not submit secrets, access tokens, private keys, credentials, personal information, or confidential project data to AI services.

### Review and testing requirements

- Backend architecture, security decisions, business rules, and final implementation decisions remain the responsibility of human contributors and maintainers.
- Clearly disclose meaningful AI assistance in the pull request description, including which parts were assisted and how the output was verified.
- Before submitting Rust changes, run the checks applicable to the crate or workspace, such as `cargo fmt --check`, `cargo clippy`, and `cargo test`. Run dependency security checks such as `cargo audit` when available and relevant.
- Never merge AI-assisted code solely because it compiles or because an AI tool says it is correct. Review behavior, error handling, authorization, data validation, and tests.

### Core principle

**AI may assist contributors, but it must not replace human judgment, ownership, or accountability.** BetterLucenaCity's Rust backend should remain human-directed, with minimal and controlled use of Agentic AI.

All contributors must also follow the project's [Code of Conduct](CODE_OF_CONDUCT.md).

## Submitting Changes

1. Create a feature branch: `git checkout -b feat/my-feature`
2. Commit with a clear message describing _what_ and _why_
3. **Run the test suite before pushing:**

   ```bash
   npm run gh-test
   ```

   `gh-test` runs `eslint` followed by `next build`. **You must not push if it reports any errors.** Fix all failures before proceeding.

4. Push to your fork and open a Pull Request against `main`
5. Describe what changed and how to test it; link any related issues

## Reporting Issues & Data Inaccuracies

When filing a bug, please include:

- What you expected vs. what happened
- Steps to reproduce
- Screenshots if visual

**For data inaccuracies or transparency reports, please include:**

- The correct value and **its reliable source** (URL or document reference)
- **Supporting documents** — link to the PDF, ordinance, LGU Facebook post, FOI response, or attach a photo/scan (with date and office/seal visible)
- Document metadata if available: reference number, date issued, issuing office
- How you verified it (e.g., "Visited City Hall on 2026-08-28, confirmed with Business Permits Office")

No supporting document? Tell us how we can verify your report — submissions without any verifiable reference will be reviewed but not published until validated. See [`/contribute`](/contribute) for the guided submission form — anyone is welcome to share a valid report. **Please use this website form, not a public GitHub Issue, for data reports** to keep the conversation private.

> **Corrections & large datasets:** these automatically open a **private three-way discussion on the website** (not a GitHub Issue) between the Source (you), the Data Validators, and the Head Maintainer (administrator). All questions, extra supporting documents, and the final publish/reject decision stay in that private thread — protecting your privacy and well-being while preserving transparency for the decision.

## License

By contributing, you agree that your contributions will be licensed under the same license as the project (see [LICENSE.md](LICENSE.md)).

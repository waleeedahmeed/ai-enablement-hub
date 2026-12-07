# Document catalog: `docs/context/`

These documents are based on widely used practice:
- **arc42 and the C4 model** (architecture views)
- **ARCHITECTURE.md / codebase map** (a navigation-first overview of the code)
- **Diátaxis** (keep explanation, how-to and reference separate)
- **ADRs in MADR style** (decision records)
- **AI "memory bank" and steering files** (product, tech and structure context loaded on demand)

## Standard header (every document)

```markdown
# <Title>

> **Purpose:** <the one question this document answers>. **Read when:** <task or situation>.
> **Last verified:** <YYYY-MM-DD> · **Sources:** `<path>`, `<path>`
```

## Writing rules (every document)

- Use repository-root-relative paths in backticks, such as `api/src/Controllers/UserController.php`.
- Prefer tables and short bullets. Use prose only to explain *why*.
- Draw diagrams in Mermaid (`flowchart`, `sequenceDiagram`, `erDiagram`). GitHub renders Mermaid, and AI tools can read it as text.
- Give at most one short code excerpt (10 lines or fewer) per pattern, only when a path reference isn't enough.
- Size limits: 300 lines maximum, except index-style documents (`codebase-map`, `api`, `features`, `data-model`), which may reach 500.

## Generation order and documents

Facts-first documents come first, so later ones can cite them. **Core** documents are always created. **Conditional** documents are created only when the inventory shows they apply. A document's id, used in `only=`, is its file name without `.md`, for example `only=data-model,api`.

### 1. `codebase-map.md` — core
- **Answers:** Where does each kind of code live?
- **Sections:**
  - **Directory map** table: path, responsibility, key files, depends on.
  - **Entry points:** app bootstrap, routers, CLI, cron jobs.
  - **"To change X, look in Y"** quick-lookup table, with 10-25 rows.
  - **Do-not-edit areas:** generated code, vendored code, third-party libraries.
- **Evidence:** folder tree (2-3 levels), manifests, bootstrap files.

### 2. `architecture.md` — core
- **Answers:** How is the system built and how does a request flow?
- **Sections:**
  - **System context:** a Mermaid diagram of users, the system and external systems.
  - **Components:** a table of component, technology, path and responsibility (C4 containers).
  - **Request lifecycle:** one real request traced end to end, with file paths (`sequenceDiagram` optional).
  - **Cross-cutting concerns:** configuration, authentication, error handling, logging, internationalization, caching.
  - **Deployment topology:** only if known.
  - **Architectural constraints and legacy areas.**
- **Evidence:** entry points, routing, base classes, configuration loading.

### 3. `data-model.md` — conditional (database present)
- **Answers:** What data exists and how is it related?
- **Sections:**
  - **Core entities** table: table, purpose, key columns, relations (the 10-30 most important tables).
  - **Mermaid `erDiagram`** of core entities only (15 or fewer).
  - **Naming and column conventions:** IDs, timestamps, soft deletes, status enums.
  - **Schema changes:** where migrations live, how they're named and how they're applied.
  - **Seed and demo data.**
- **Evidence:** schema files, migrations, models, query code. Never row data.

### 4. `api.md` — conditional (HTTP endpoints present)
- **Answers:** Which endpoints exist and where are they handled?
- **Sections:**
  - **Base paths and API styles:** list every API layer separately, for example a modern API and a legacy one.
  - **Authentication:** how requests are authenticated, and roles.
  - **Endpoint index**, grouped by area: method, path or action, handler file, auth or role.
  - **Request and response conventions:** envelope shape, error format, pagination, status codes.
  - **How to add an endpoint:** steps with reference files.
- **Evidence:** routers, controllers, endpoint files. Link the OpenAPI spec if one exists instead of copying it.

### 5. `features.md` — conditional (more than about 5 features)
- **Answers:** For a feature, which files across the stack implement it?
- **Sections:**
  - **Feature table:** feature, user role, UI entry (page or JS module), backend handler, tables, notes.
  - **Feature groups:** grouped by product area.
- **Evidence:** menus, routes, page files, controllers, tables. This is the most valuable navigation document for AI agents.

### 6. `conventions.md` — core
- **Answers:** How is code written here?
- **Sections:** per layer (backend, frontend, database, tests), each pattern with a reference file to copy:
  - naming
  - structure
  - error handling and response shape
  - validation
  - data access
  - state and UI composition
  - internationalization
  - comments
  - **Legacy patterns to avoid in new code.**
- **Evidence:** linters and formatters, plus 3-5 representative files per layer.
- **Rule:** `AGENTS.md` keeps only the top 5-10 rules; the detail lives here.

### 7. `development.md` — core
- **Answers:** How do I set up, run, test, debug and ship a change?
- **Sections:**
  - **Prerequisites:** runtime versions and local stack.
  - **Setup.**
  - **Configuration:** environment variable *names* and their purpose.
  - **Run.**
  - **Test:** automated, or the manual verification checklist if there are no tests.
  - **Debug and logs:** where logs are written.
  - **Database changes.**
  - **Deploy.**
  - **Golden path, add a feature:** numbered steps with reference files.
- **Evidence:** manifests, scripts, CI, README, interview answers.

### 8. `security.md` — conditional (authentication, roles or sensitive data present)
- **Answers:** How are users authenticated and authorized, and what must be protected?
- **Sections:**
  - **Authentication flow.**
  - **Roles and permissions matrix:** role, then what it can access.
  - **Where authorization is enforced:** file paths.
  - **Secret and configuration handling:** names only.
  - **Input validation and output encoding approach.**
  - **Sensitive data and areas.**
  - **Rules for new code.**
- **Evidence:** auth middleware, token code, role checks, configuration. Describe gaps at a high level only.

### 9. `integrations.md` — conditional (external services present)
- **Answers:** Which external systems are used and how?
- **Sections:** a table of service, purpose, configuration variable names, code location and failure handling; then webhooks and callbacks; then email, SMS, payment and storage.
- **Evidence:** SDK imports, HTTP client calls, configuration.

### 10. `glossary.md` — core
- **Answers:** What do the domain terms mean, and what are they called in the code?
- **Sections:** a table of term, meaning, code names (classes, tables, files, UI labels), and synonyms to avoid. Include terms in the UI's other languages when the product is multilingual.
- **Evidence:** entity and table names, UI labels, translation files, interview answers.

### 11. `overview.md` — core
- **Answers:** What is this product, for whom, and why?
- **Sections:**
  - **Purpose:** 2-4 lines.
  - **Users and roles.**
  - **Main capabilities.**
  - **Key user journeys:** 3-6 journeys, each with the feature row it maps to in `features.md`.
  - **Business rules and invariants.**
  - **Out of scope.**
- **Evidence:** README, UI pages and menus, earlier documents, interview answers.

### 12. `known-issues.md` — core
- **Answers:** What is fragile, deprecated, or likely to surprise a newcomer?
- **Sections:** a table of area, issue, impact and workaround or guidance; then legacy or duplicate code paths; then TODO and FIXME clusters (counts and locations); then traps such as environment quirks and hardcoded values.
- **Evidence:** TODO/FIXME scan, duplicated modules, interview answers.

### 13. `decisions/` — conditional (decisions evidenced or confirmed by the user)
- **Answers:** Why was something done this way?
- **Files:**
  - `decisions/README.md`: an index of number, title, status and date.
  - `decisions/NNNN-kebab-title.md`: one per decision, using the template below.
- Record only decisions that the code clearly shows or the user confirms, such as "two API layers coexist" or "JWT for API auth". Never invent a rationale; when the reason is unknown, write `Rationale: UNVERIFIED`.

```markdown
# NNNN. <Decision title>
- **Status:** Accepted | Superseded by NNNN
- **Date:** <YYYY-MM-DD or "before YYYY-MM-DD">
## Context
## Decision
## Consequences
```

### 14. `README.md` — always, written last
- **Answers:** Which document should I read for my task?
- **Sections:**
  - **Context map** table: document, the question it answers, read when.
  - **How these documents are maintained:** the update rule and the `/onboard-project mode=update` command.
  - **Last full verification date.**

## Choosing documents for small projects

For fewer than about 30 source files, create only `README.md`, `overview.md`, `architecture.md` (with the codebase map merged in as a section), `development.md` and `conventions.md`. Don't create documents that would hold fewer than about 10 useful lines.

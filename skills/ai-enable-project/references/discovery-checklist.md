# Discovery checklist

Collect each item as `fact -> evidence path`. Skip an item if the project has nothing for it. Don't guess.

## 1. Identity

- Project name and one-sentence purpose (README, package/manifest description).
- Project type: web app, API, CLI, library, mobile, desktop, WordPress plugin/theme, monorepo, etc.
- Business domain terms used in code (entity/model names, glossary in docs).

## 2. Stack and versions

Read the manifest files that exist:

| Ecosystem | Files |
|---|---|
| JavaScript/TypeScript | `package.json`, `tsconfig*.json`, `pnpm-workspace.yaml`, `turbo.json`, `nx.json`, `.nvmrc` |
| PHP | `composer.json`, `phpunit.xml*`, `phpcs.xml*`, `wp-config*.php` (names only, never values), plugin/theme headers, `style.css` header |
| Python | `pyproject.toml`, `requirements*.txt`, `setup.cfg`, `Pipfile`, `tox.ini`, `.python-version` |
| .NET | `*.sln`, `*.csproj`, `global.json`, `Directory.Build.props` |
| Java/Kotlin | `pom.xml`, `build.gradle*`, `settings.gradle*` |
| Go / Rust / Ruby | `go.mod`, `Cargo.toml`, `Gemfile` |
| Containers/infra | `Dockerfile`, `docker-compose*.yml`, `*.tf`, `k8s/`, `helm/` |

Record the language version, framework and major version, package manager (from the lockfile), database/ORM, and key libraries (auth, state, UI kit, HTTP, queue, testing).

## 3. Commands (most valuable section)

Find exact commands for: install, dev/run, build, test (all, single file, single test), lint, format, type-check, migrations, seeding, and codegen.

Sources: `scripts` in `package.json`, `composer.json` scripts, `Makefile`, `justfile`, `Taskfile.yml`, `tox.ini`, `noxfile.py`, CI workflow steps (`.github/workflows/*.yml`, `.gitlab-ci.yml`, `azure-pipelines.yml`), README "Getting started", and `CONTRIBUTING.md`.

Prefer commands that CI actually runs; those are verified.

## 4. Layout and architecture

- Top-level folder map: what each important directory contains (2 levels deep is usually enough).
- Entry points: main files, route definitions, bootstrap/plugin main file, DI container setup.
- Architectural pattern visible in code: MVC, layered, hexagonal, feature folders, monorepo packages, hooks/filters (WordPress), etc.
- Data flow for one typical request or feature, traced through the actual files.
- External integrations: payment, email, storage and third-party APIs (names only).

## 5. Conventions (infer from config plus 3-5 representative files)

- Formatter/linter config: `.editorconfig`, `.prettierrc*`, `eslint.config.*`/`.eslintrc*`, `phpcs.xml`, `ruff.toml`, `.rubocop.yml`, `stylecop`, etc.
- Naming: files, classes, functions, DB tables, CSS classes, i18n text domains.
- Patterns repeated across files: error handling, logging, validation, API response shape, DI, state management, component structure.
- Comment/docblock style and language of UI strings (i18n).
- Git conventions: commit message style (from `git log --oneline -20` if available), branch naming, PR template.

## 6. Testing

- Framework, test file location and naming pattern, fixtures/factories, mocking approach.
- How to run one test, plus coverage thresholds.
- Test types present: unit, integration, e2e (Playwright/Cypress), snapshot.

## 7. Boundaries and gotchas

- Generated or vendored code that must not be edited by hand.
- Secret/config files (record names only): `.env*`, `*.pem`, `credentials*`, `wp-config.php`, `appsettings.*.json`.
- Legacy/deprecated areas, migration-in-progress notes, and TODO/FIXME clusters.
- Platform quirks: OS-specific scripts, required services (DB, Redis), and ports.

## 8. Existing documentation

- `README*`, `CONTRIBUTING*`, `docs/`, ADRs (`docs/adr`, `docs/decisions`), `CHANGELOG*`, API specs (`openapi.*`), and architecture diagrams.
- Existing AI files (see Phase 0). Treat their content as user-authored evidence to keep.

## 9. Candidate skills and subagents

Look for repeated multi-step workflows that justify a skill, for example:

- Adding a new endpoint/module/component/plugin feature, when there is a clear repeated file pattern.
- Creating a DB migration, adding a translation, or releasing a version.

And for roles that justify a subagent: a code reviewer for project conventions, a test writer using the project's test framework, or a security reviewer for sensitive areas.

Only propose a candidate when the codebase shows the pattern at least twice.

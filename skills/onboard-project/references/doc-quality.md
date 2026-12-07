# Documentation quality checks

Use these checks after each document (Phase 3), for the whole set (Phase 5), and to score documents in `audit` mode.

## Per-document checks

- [ ] It starts with the standard header, including **Purpose**, **Read when**, **Last verified** and **Sources**.
- [ ] It answers only its one question from the catalog. Content that belongs to another document is replaced with a link to it.
- [ ] Every path in backticks exists. Spot-check at least 5 per document.
- [ ] Every command appears in a manifest, script or CI file, or in the user's answers.
- [ ] Every table, endpoint, feature and role listed was seen in the code. Spot-check 3 against the source.
- [ ] Tables and bullets are used for reference content. There are no code excerpts over 10 lines.
- [ ] Mermaid diagrams are syntactically valid and small: 15 nodes or entities at most.
- [ ] It is within its size limit (300 lines, or 500 for index-style documents).
- [ ] It contains no secret values, credentials, personal data or production row data.
- [ ] Uncertain facts are marked `UNVERIFIED` or left out. Nothing is guessed.

## Whole-set checks

- [ ] `docs/context/README.md` lists every document and the links resolve.
- [ ] `AGENTS.md` has a `## Project context` section under 25 lines, with the context map and the update rule. Every document in `docs/context/` appears in that map.
- [ ] No fact is stated in two documents. For example, endpoints appear only in `api.md`, and others link to it.
- [ ] Terms are used consistently with `glossary.md`.
- [ ] `features.md` rows point to real files in `codebase-map.md` areas and real tables in `data-model.md`.
- [ ] Existing project documentation is linked, not duplicated.

## Freshness checks (`update` and `audit` modes)

- [ ] Compare each document's **Sources** with changes since its **Last verified** date (`git log --since=<date> --name-only -- <sources>` when git is available).
- [ ] New top-level folders, tables, endpoints or features that appear in no document are flagged.
- [ ] Documents that reference deleted files are flagged.

## Audit report format

```
| Document | Score (Pass/Partial/Fail) | Stale? | Top issue | Fix |
|---|---|---|---|---|
| api.md | Partial | Yes (12 files changed) | 3 new endpoints in rest/quiz.php missing | Run /onboard-project mode=update only=api |
```

End with an overall verdict (Ready / Needs refresh / Rebuild) and the exact command to fix it.

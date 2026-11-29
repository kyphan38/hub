# Agent instructions (hub)

Workspace rules in `../AGENTS.md` also apply (small files, English in code, no em dash, no co-author, minimal UI copy).

## Git commits

Follow `.cursor/rules/git-commits.mdc` - loaded automatically in this workspace.

Format: `<type>(<scope>): <summary>`

Commit only. Do not push unless explicitly asked.

## Map
- Pages: `src/app/page.tsx` (apps + daily heatmap), `src/app/links/page.tsx`, `src/app/costs/page.tsx`, `src/app/health/page.tsx`.
- Cross-app Firestore readers: `src/lib/today/sources.ts` (uses `src/shared/contracts/hub-today.ts`), `src/lib/costs/sources.ts`, `src/lib/health/sources.ts`, browser error intake at `src/app/api/errors/route.ts`.

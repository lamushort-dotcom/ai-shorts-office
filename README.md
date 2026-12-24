# AI Shorts Office

Cloudflare Worker framework for an autonomous short-video production office.

## Structure

- `src/agents/` contains the 10 specialized worker agents
- `src/workflows/orchestrator.ts` contains the Chief Orchestrator workflow
- `src/lib/` contains shared D1 helpers and centralized prompts
- `src/index.ts` contains HTTP and cron entrypoints
- `migrations/0001_initial_schema.sql` creates the initial D1 schema

## Commands

```bash
npm run dev
npm run check
npm run cf-typegen
npm run deploy
```

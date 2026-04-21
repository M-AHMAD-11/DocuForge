# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## Artifacts

- **api-server** (`/api`): Express 5 API. Hosts `POST /api/generate` for DocuForge AI documentation generation via Gemini (`gemini-2.5-flash`), with a rich Markdown template fallback when AI is unavailable.
- **docuforge** (`/`): React + Vite + Tailwind v4 frontend (DocuForge AI). Lets users describe a project, generates a 20-section enterprise spec, and exports to PDF (jspdf + autotable), Word (docx + file-saver), and Markdown.
- **mockup-sandbox** (`/__mockup`): design previews.

## AI Integration

Gemini access via `@workspace/integrations-gemini-ai` (wraps `@google/genai`). Requires `AI_INTEGRATIONS_GEMINI_BASE_URL` and `AI_INTEGRATIONS_GEMINI_API_KEY`.

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

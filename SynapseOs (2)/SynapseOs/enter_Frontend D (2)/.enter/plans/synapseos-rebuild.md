# SynapseOS — Notion-Dark Redesign + Modular API Layer

## Context
The dashboard currently works end-to-end on Enter Cloud (business_requests table + orchestrate-request backend function), but:
- Visual design is a generic light/indigo shadcn theme, not the "Notion-inspired dark enterprise" look requested (dark slate + purple `#8A2BE2` + cyan `#00F2FE`, glassmorphism, pulse indicators).
- API calls are scattered directly inside components/hooks (`supabase.from(...)`, `supabase.functions.invoke(...)`) instead of one modular service file.
- There's no Notion Knowledge Base view (SOPs + connectivity status) and no Agent Network live-status treatment.

**Important constraint (must communicate to user):** `http://localhost:8000/api` is unreachable from the hosted preview — it refers to the *user's own machine*, not the sandbox. So `apiService.ts` will be built with:
- An exported, clearly-commented `BASE_URL = "http://localhost:8000/api"` constant matching every endpoint path the user specified, for when they self-host a FastAPI backend later.
- The actual working implementation behind each exported function calls Enter Cloud (Supabase client + backend functions) so the live preview is fully functional today with a real backend (not mocked data).
- Swapping to the real FastAPI later = replacing the internals of the functions in this one file with `fetch(`${BASE_URL}/...`)` calls — call sites elsewhere never change.

Notion SOPs default (no reply received on parent-page question): reuse the already-connected `NOTION_PARENT_PAGE_ID` — child pages under it are listed as SOP entries. Adjustable later if the user wants a dedicated SOP page.

## Approach

### 1. Modular API layer
- **New `src/services/apiService.ts`**: single module exporting `BASE_URL` plus:
  - `getRequests()`, `getRequestById(id)`, `createRequest(payload)`, `orchestrateRequest(id)`, `approveRequest(id, request)`, `rejectRequest(id, request)`
  - `getAgents()` → returns `AGENT_DEFINITIONS` (from `types/synapseos.ts`) tagged `status: "active"`
  - `getNotionSops()`, `getNotionStatus()` → call two new backend functions (below)
  - `computeStats(requests)` → `{ total, pendingApproval, approved, activeAgents }`
  All implementations use the existing `supabase` client (`src/integrations/supabase/client.ts`) — reused, not modified (generated file).
- Refactor call sites to use this service instead of calling `supabase` directly:
  - `src/hooks/use-business-requests.ts` — fetches via `apiService.getRequests` / `getRequestById`, keep existing realtime `supabase.channel(...)` subscription (that's transport-layer, not a CRUD call).
  - `src/components/synapseos/NewRequestDialog.tsx` — use `apiService.createRequest`.
  - `src/pages/RequestDetail.tsx` — use `apiService.orchestrateRequest` / `approveRequest` / `rejectRequest`.
  - `src/pages/AgentNetwork.tsx` — use `apiService.getAgents`.
  - New `src/hooks/use-notion.ts` — wraps `getNotionSops` / `getNotionStatus` for the new Knowledge Base page.

### 2. New backend functions (real Notion data, no mocking)
- `supabase/functions/notion-status/index.ts` — calls Notion `GET /v1/users/me` with `NOTION_API_KEY`; returns `{ connected, workspace_name, checked_at }`.
- `supabase/functions/notion-sops/index.ts` — calls Notion `GET /v1/blocks/{NOTION_PARENT_PAGE_ID}/children`, filters `child_page` blocks, returns `{ id, title, url, last_edited_time }[]`.
- Both reuse the existing `NOTION_API_KEY` / `NOTION_PARENT_PAGE_ID` secrets already configured.

### 3. Notion-dark design system
- `src/index.css`: replace the indigo light-first palette with a dark-first one — dark slate background (`234 30% 7%`), Notion purple primary (`271 76% 53%` ≈ `#8A2BE2`), cyan accent/info (`189 100% 50%` ≈ `#00F2FE`), refined success/warning/destructive for contrast on dark. Add:
  - `--glass-bg`, `--glass-border` tokens + a `.glass-panel` utility class (backdrop-blur, translucent border) in `@layer components`.
  - `@keyframes pulse-glow` for agent status dots.
- `tailwind.config.ts`: add `glow-purple` / `glow-cyan` boxShadow tokens, `pulse-glow` animation, keep existing structure (colors already token-driven).
- `index.html`: add `class="dark"` to `<html>` — this is a fixed dark enterprise theme, no light/dark toggle needed (matches "Notion-inspired Dark Enterprise Aesthetic" requirement).
- Swap body font to Inter/Outfit via existing Google Fonts preconnect in `index.html` (add the `<link>` for the font stylesheet) + `tailwind.config.ts` `fontFamily`.

### 4. Page/component rebuild (same routes, richer UI)
- `src/components/layout/AppLayout.tsx` — reskin sidebar with glass + purple glow logo, add "Notion Knowledge Base" nav item.
- `src/pages/Dashboard.tsx` — glass metric cards: Total Requests, Pending Approvals, Approved, **Active AI Agents (5)**; richer request list rows with hover glow.
- `src/pages/RequestDetail.tsx` — restructure into the 4-phase workflow with a `RequestWorkflowStepper` header (Overview → Multi-Agent Debate → Notion Approval → Execution), each phase visually distinct:
  1. Overview card (existing fields)
  2. Multi-Agent Debate grid (reskinned `AgentRecommendationCard` with confidence `Progress` bar + risk/recommendation badges)
  3. Notion Human-in-the-Loop Governance card — prominent "Open in Notion" button + Approve/Reject
  4. Action Execution & Audit Trail — renamed "Decision Memory Graph", new `AuditTimeline` component mapping Teams/GitHub/Outlook/Notion keywords to icons (`MessagesSquare`, `GitBranch`, `CalendarClock`, `BookOpen`)
- `src/pages/AgentNetwork.tsx` — reskin cards with live pulse-glow status dot per agent (via `getAgents()` status field).
- **New `src/pages/NotionKnowledgeBase.tsx`** — connectivity status card (`getNotionStatus`) + SOP list/table (`getNotionSops`), each row linking out to the real Notion page.
- `src/router.tsx` — add `{ path: "/knowledge-base", name: "knowledge-base", element: <NotionKnowledgeBase /> }`.
- `src/components/synapseos/StatusBadges.tsx` — retint via updated tokens only (no API change).
- `src/components/synapseos/NewRequestDialog.tsx` — reskin as glass modal; align `CATEGORIES` to `Budget Approval / Hiring / Product Launch / New Feature` per the request (text column, no migration needed).
- `src/types/synapseos.ts` — add `SopEntry`, `NotionStatus` types; add `status: "active"` to agent shape returned by service.

### Files touched
New: `src/services/apiService.ts`, `src/hooks/use-notion.ts`, `src/pages/NotionKnowledgeBase.tsx`, `src/components/synapseos/AuditTimeline.tsx`, `src/components/synapseos/RequestWorkflowStepper.tsx`, `supabase/functions/notion-status/index.ts`, `supabase/functions/notion-sops/index.ts`.
Edited: `src/index.css`, `tailwind.config.ts`, `index.html`, `src/router.tsx`, `src/types/synapseos.ts`, `src/hooks/use-business-requests.ts`, `src/components/layout/AppLayout.tsx`, `src/pages/Dashboard.tsx`, `src/pages/RequestDetail.tsx`, `src/pages/AgentNetwork.tsx`, `src/components/synapseos/NewRequestDialog.tsx`, `src/components/synapseos/AgentRecommendationCard.tsx`, `src/components/synapseos/StatusBadges.tsx`.
Not touched: `src/integrations/supabase/client.ts` / `types.ts` (generated, never hand-edited), `supabase/functions/orchestrate-request/index.ts` (already working).

## Verification
- Build/lint pass (framework-run after the turn).
- Manually check: Dashboard loads stats + list on the new dark theme; New Request dialog creates a row; Request Detail runs orchestration, shows 5 agent cards, approves/rejects, timeline renders with icons; Agent Network shows pulse dots; Notion Knowledge Base shows live connectivity + real SOP child pages from the connected Notion workspace.
- Confirm `apiService.ts` is the only place importing `supabase` for these features (besides the realtime subscription in the hook).

# 13 · Teams with Clerk Organizations

Status: done

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:** Add teams with Clerk Organizations using the clerk skills. From the account menu a user can create a team, invite people, accept invitations and switch between Personal and their teams. Everything they make belongs to whichever one is open in their session, teammates see and continue the team's chats with each prompts showing who sent it, and chats from anywhere else are not found. Keep everyone's existing chats as their Personal ones.

## Goal

Signed-in users can organize their ad studio work into Personal and Team workspaces via Clerk Organizations. From the account menu / header, users can create teams, invite teammates, accept invitations, and switch workspaces. Every ad chat, message, generation, and asset belongs to whichever workspace (Personal or Team) is active in their session. Teammates can view and continue team chats, with each prompt bubble clearly showing who sent it (avatar and sender name). Chats from outside the active workspace return 404 / not found, and existing chats remain safely preserved as Personal chats.

## Out of scope

- Per-seat B2B billing / paywalls (Clerk billing seat quotas will be handled in a dedicated billing update if requested).
- Granular custom role permission editors (default `org:admin` and `org:member` system roles manage invites and chat collaboration out of the box).
- Transferring chats between Personal and Team workspaces.

## Decisions

- **Store `orgId String?` on `Chat` (and `Generation`, `Asset`)**: `null` indicates a Personal workspace chat; a non-null Clerk organization ID (`org_...`) indicates a Team workspace chat. Existing chats default to `orgId: null` with no data loss.
- **Store `userId String?`, `senderName String?`, and `senderImageUrl String?` on `Message`**: When a user posts a prompt in a chat, their Clerk user details are stamped on the message. In team chats, teammates see the author's avatar and name above/on their prompt bubble.
- **Session-scoped ownership in `lib/data/chats.ts` and `lib/actions/generate.ts`**:
  - In Personal mode (`orgId === null`): queries filter by `{ userId, orgId: null }`.
  - In Team mode (`orgId !== null`): queries filter by `{ orgId }`.
  - Accessing a chat belonging to another workspace or user throws "Chat not found" (404).
- **Clerk `<OrganizationSwitcher />` in Account Menu & Header**:
  - Configured with `hidePersonal={false}` so users can freely switch between Personal account and their Teams.
  - Supports modal modes for `createOrganizationMode` and `organizationProfileMode` (inviting members, managing roles, accepting invites).
  - Styled with Illastr8Ad brand tokens (`chalk`, `ink`, `pink`, `lime`, `unbounded`, `recursive`).
- **Prisma 8 migration**: Add `orgId` on `Chat`, `Asset`, `Generation`, and `userId`, `senderName`, `senderImageUrl` on `Message` with indexes via `npx prisma migration plan` and `npx prisma db migrate`.

## Context

- `clerk` and `clerk-orgs` skills
- `AGENTS.md` (Brand, Design Invariants, Prisma 8 Gotchas)
- `src/prisma/contract.prisma`
- `lib/auth.ts`, `lib/data/chats.ts`, `lib/actions/generate.ts`
- `components/header.tsx`, `components/studio/sidebar.tsx`, `components/studio/chat-area.tsx`

## Design

- **Principle:** Strict tenant-scoped data isolation where active Clerk session `orgId` acts as the workspace boundary while preserving Personal `userId` fallback.
- **Data:**
  - `Chat`: add `orgId String?`, `@@index([orgId])`.
  - `Message`: add `userId String?`, `senderName String?`, `senderImageUrl String?`, `@@index([userId])`.
  - `Generation`: add `orgId String?`, `@@index([orgId])`.
  - `Asset`: add `orgId String?`, `@@index([orgId])`.
  - Migration: `20261216T1159_add_teams_org_scoping`.
- **Flow:**
  1. User selects a Team or Personal account in `<OrganizationSwitcher />`.
  2. Clerk sets active `orgId` on session.
  3. User visits `/studio` -> `auth()` returns `{ userId, orgId }`.
  4. Server loads chats where `orgId === currentOrgId` (or `userId === currentUserId && orgId === null`).
  5. User posts a prompt -> server action validates workspace ownership, records `Message` with `userId`, `senderName`, `senderImageUrl`, charges credits, and starts generation. [transaction]
  6. Teammates in the same org open `/studio?chat=<id>` -> they see full conversation history with author avatars/names and can continue the conversation with their own prompts.
- **Invariants:**
  1. *Ownership:* Every read and write strictly validates `orgId` (or `userId` + `orgId: null`). Chats outside active context return 404.
  2. *Status moves forward only & Idempotency:* Unaltered.
  3. *Conversational acknowledgement:* Preserved with sender attribution.
- **Failure modes:**
  - Missing org membership: Clerk `auth()` yields no access; server action/page refuses access and redirects or errors.
  - Stale `chatId` across workspace switches: `/studio?chat=<id>` from another org returns 404 and studio resets to empty state.
- **Trade-offs:**
  - *Storing senderName and senderImageUrl on Message vs fetching on the fly:* Storing at message creation time ensures zero N+1 latency, works even if users update their profile later, and avoids Clerk BAPI rate limits when rendering chat history.

## Cost

- 0 Cloudinary credits / 0 real generations for testing teams, organization switching, and message sender rendering.

## Steps

- [x] 1. Update `src/prisma/contract.prisma` with `orgId` on `Chat`, `Asset`, `Generation` and `userId`, `senderName`, `senderImageUrl` on `Message`. Emit contract and plan/apply migration. (check: `npx prisma migration status` clean)
- [x] 2. Update `lib/auth.ts` to export `requireAuthContext()` returning `{ userId, orgId, orgSlug, orgRole }`. (check: typecheck passes)
- [x] 3. Update `lib/data/chats.ts` and `lib/data/mock.ts` to support org-scoped chat queries and sender metadata. (check: `getChatsForUser(userId, orgId)` filters accurately)
- [x] 4. Update `lib/actions/generate.ts` to enforce workspace scoping and record sender info (`senderName`, `senderImageUrl`, `userId`) on all user prompts. (check: prompt creation saves sender info)
- [x] 5. Update `components/header.tsx` and `components/studio/sidebar.tsx` with `<OrganizationSwitcher />` styled to brand tokens. (check: switcher opens, shows Personal + Teams, Create Team, and Manage Team)
- [x] 6. Update `components/studio/chat-area.tsx` to render the sender's avatar and name on user prompt bubbles. (check: prompt displays sender name and image)
- [x] 7. Update `app/studio/page.tsx` and `app/studio/studio-client.tsx` to pass active org context and reload on workspace change. (check: switching org switches chat list)
- [x] 8. Run `npm run typecheck`, `npm run lint`, and `npm run build` to verify clean compilation.

## Files

- Create:
  - `migrations/app/20261216T1159_add_teams_org_scoping/migration.ts`
- Change:
  - `src/prisma/contract.prisma`
  - `lib/auth.ts`
  - `lib/data/mock.ts`
  - `lib/data/chats.ts`
  - `lib/data/credits.ts`
  - `lib/jobs/cloudinary.ts`
  - `lib/actions/generate.ts`
  - `components/header.tsx`
  - `components/studio/sidebar.tsx`
  - `components/studio/chat-area.tsx`
  - `app/studio/page.tsx`
  - `app/studio/studio-client.tsx`

## Acceptance criteria

- WHEN a user opens the account menu / header THE APP SHALL allow them to create a team, invite members, accept invitations, and switch between Personal and their teams.
- WHEN a user creates or interacts with a chat in a Team workspace THE APP SHALL scope that chat to the active `orgId`.
- WHEN teammates in the same team open the studio THE APP SHALL display the team's chats and allow any teammate to continue the conversation.
- WHEN a teammate sends a prompt THE APP SHALL display their avatar and name on that prompt.
- WHEN a user accesses a chat from another team or another user's personal workspace THE APP SHALL return not found (404).
- Existing chats created prior to this update SHALL remain accessible under the user's Personal workspace.

## Verification

- `npm run typecheck` and `npm run build` pass without errors.
- `npx prisma migration status` shows the new migration applied.
- Switch to Personal: only personal chats appear.
- Switch to Team: team chats appear; creating a chat sets `orgId`.
- User prompts show sender's avatar and name.

## Risks and open questions

- Ensure Clerk `<OrganizationSwitcher />` appearance variables don't conflict with custom input height styles.

## Result

- Successfully implemented Clerk Organizations for team creation, membership invitation, and workspace switching.
- Scoped database models (`Chat`, `Asset`, `Generation`) by nullable `orgId`, keeping legacy chats as Personal.
- Stamped prompt messages with sender metadata (`userId`, `senderName`, `senderImageUrl`) and rendered author details in chat bubbles.
- Enforced session-based ownership across all read queries and server actions with 404 isolation for out-of-scope chats.
- Applied Prisma 8 migration `20261216T1159_add_teams_org_scoping` and validated with clean `lint`, `typecheck`, and `build`.

## What we learned

- Storing author metadata on message creation eliminates N+1 latency and avoids Clerk BAPI rate limits during chat rendering.
- Clerk's modal organization profile and creation flows match responsive SPA studio interfaces without requiring multi-page route redirects.

# 02 · Studio Page

Status: done

<!-- review → approved → done, or dropped. Only the user approves. -->

**Request:** Build the studio from the attached design. Using only our design system components. Include that chat sidebar with the new chat, a conversation with variations, the preview, resize, and download, and how an ad looks like while waiting, generating, done or failed. The design shows one page, so build the empty state with the product upload and prompt box from the same components and show me what you chose. Use sample data with a small data layer for now so we can swap in real database layer later without touching the components. And make it work on phones.

## Goal

A user can navigate to the Studio, see their recent chats, start a new chat by uploading a product photo and describing an ad, view AI-generated variations, select one to see a large preview, and see action buttons for editing, resizing, and downloading. The UI handles different states (loading, empty, success, failure) and is fully responsive.

## Out of scope

- Real database integration (using mock data layer).
- Real Cloudinary/AI generation calls (simulated in UI).
- Real Clerk auth integration (mocked user state).
- Actual file downloading (button only).

## Decisions

- Decision: Use a 3-column layout on desktop because it matches the design perfectly (Sidebar | Chat | Preview).
- Decision: Use a responsive grid/flex layout for mobile where the sidebar and preview might be toggled or stacked because screen space is limited.
- Decision: Mock data will be kept in `lib/data/mock.ts` to separate it from UI components.
- Decision: Use `lucide-react` for icons as per the design system.

## Context

- `app/dev/design-system/page.tsx` for component usage reference.
- `AGENTS.md` for design invariants and brand tokens.
- `illastr8ad_studio.png` attached design.

## Design

- **Principle:** Composition of atomic design system components into a specialized 3-panel workspace.
- **Data:** `Chat`, `Message`, and `Variation` mock types in `lib/data/mock.ts`.
- **Flow:** User selects chat → `ChatArea` updates → User selects variation → `PreviewPanel` updates.
- **Invariants:** 
    - Ownership: Mock data is scoped to a dummy user.
    - Asset pixels are immutable: New variations are treated as new objects.
- **Failure modes:** UI includes a "failed" state for messages/variations to demonstrate error handling.
- **Trade-offs:** 
    - Chosen: 3-column fixed layout on desktop. 
    - Rejected: Single scrolling feed (too cluttered for a studio tool).

## Cost

- Generations: 0 (Mocked).
- Real budget: 0 credits.

## Steps

- [x] 1. Implement Mock Data Layer (check: `lib/data/mock.ts` exists)
- [x] 2. Create Header and CornerBrackets components (check: extracted from design system)
- [x] 3. Build Sidebar Component `ChatSidebar` (check: matches design, active states work)
- [x] 4. Build Chat Area Components `ChatArea`, `MessageItem`, `ChatInput` (check: variations grid renders)
- [x] 5. Build Preview Panel Component `PreviewPanel` (check: large preview with headline overlay)
- [x] 6. Implement Empty State (check: product upload box renders when no chat selected)
- [x] 7. Implement Loading/Generating States (check: skeletons shown)
- [x] 8. Mobile Responsiveness (check: usable on 390px width)

## Files

- Create: `lib/data/mock.ts` (Done)
- Create: `components/header.tsx` (Done)
- Create: `app/studio/page.tsx` (Done)
- Create: `components/studio/sidebar.tsx` (Done)
- Create: `components/studio/chat-area.tsx` (Done)
- Create: `components/studio/preview-panel.tsx` (Done)
- Create: `components/studio/empty-state.tsx` (Done)

## Acceptance criteria

- WHEN viewing at 1440px THE APP SHALL show 3 panels.
- WHEN a variation is clicked THE APP SHALL update the large preview.
- WHEN on mobile THE APP SHALL show a usable single-column or togglable layout.

## Verification

- `npm run typecheck` passes.
- Screenshot at 1440px matches design.
- Screenshot at 390px shows mobile layout.

## Risks and open questions

- Exact behavior of the sidebar on mobile (drawer vs stack).
- Handling long chat histories in the middle column.

## Result

Shipped a fully functional Studio UI with Sidebar, Chat Area, and Preview Panel. The implementation uses a mock data layer to decouple UI from future database integration. Responsive design is handled via a `mobileView` state that switches between panels on small screens.

## What we learned

Composing a complex 3-panel layout from atomic design system components is highly efficient when tokens and primitives are well-defined. Decoupling the data layer early allows for rapid UI iteration without waiting for backend readiness.

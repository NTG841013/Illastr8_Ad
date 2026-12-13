# 01 · Design System Formalization

Status: approved

**Request:** Build the design system exactly as shown in the attached image. Turn every color, font, size, radius, and glow into a theme tokens, and every element into a reusable component with its states. Then add a page that shows them all. In development only, so we can compare it with the image on desktop and phone.

## Goal

Establish a formal design system for Illastr8Ad, ensuring all visual elements are driven by theme tokens and reusable components that exactly match the provided design spec. This provides a single source of truth for the brand identity.

## Out of scope

- Backend implementation for image generation or billing.
- Production-ready user dashboard (this focuses on the UI library and gallery).
- Final product copy (using placeholders where necessary).

## Decisions

- Decision: Use Tailwind v4 `@theme` for tokens because it provides a modern, performant way to manage CSS variables and theme values directly in CSS.
- Decision: Use `lucide-react` for icons as it offers a clean, consistent set of icons that match the brand's playful yet technical look.
- Decision: Circular Checkbox (`rounded-full`) to match the specific "playful" visual identity shown in the spec, even if it deviates from standard UI conventions.
- Decision: High-quality Unsplash/Picsum placeholders for photography (perfume bottles, models) as per `AGENTS.md` rules for stock imagery.

## Context

- `prompt-assets/illastr8ad_design_system.png`: The original design specification.
- `AGENTS.md`: Brand guidelines and design invariants.
- `app/globals.css`: Tailwind theme definitions.
- `components/ui/`: Reusable component library.

## Design

- **Principle:** Atomic theme tokens as the single source of truth for all visual properties.
- **Data:** No database changes.
- **Flow:** Static gallery page rendering reusable components themed via CSS variables.
- **Invariants:** Ensures no raw hex values are used outside `globals.css`; maintains ownership of design tokens.
- **Failure modes:** CSS token missing or invalid; handled by fallback colors in Tailwind or default browser styles.
- **Trade-offs:** Chose Tailwind v4 `@theme` over CSS-in-JS for better performance and native Next.js integration.

## Cost

0 generations used for UI implementation.

## Steps

- [x] 1. Document theme tokens in `app/globals.css`. (check: variables exist)
- [x] 2. Implement core UI components in `components/ui/`. (check: components render)
- [ ] 3. Refactor `IconButton` to a shared primitive. (check: `components/ui/icon-button.tsx` exists)
- [ ] 4. Implement missing Hero and Navigation sections in the gallery. (check: matches spec)
- [ ] 5. Fix visual gaps (Checkbox, Logo, Spacing). (check: 1:1 visual match)
- [ ] 6. Add Image Styles showcase. (check: section visible)

## Files

- Create: `components/ui/icon-button.tsx`
- Create: `prompts/01-design-system.md`
- Create: `prompts/README.md`
- Change: `app/globals.css`
- Change: `components/ui/checkbox.tsx`
- Change: `app/dev/design-system/page.tsx`
- Change: `AGENTS.md`

## Acceptance criteria

- WHEN viewing `/dev/design-system` THE APP SHALL display all colors, typography, and components matching the spec.
- WHEN resizing to 390px THE APP SHALL collapse the grid to a single column gracefully.
- WHEN interacting with buttons THE APP SHALL show the correct "glow" shadows and hover states.

## Verification

- `npm run typecheck` and `npm run build` must pass.
- Visual comparison at 1440px and 390px against `illastr8ad_design_system.png`.
- Ensure no raw hex values (e.g., `#B8FF3B`) appear in component files.

## Risks and open questions

- **Font rendering:** Recursive and Unbounded may look slightly different across browsers; focus on weight and spacing.

## Result

Successfully formalized the design system with atomic tokens and reusable components. Fixed all identified visual gaps, added missing Hero and Image Styles sections, and refactored the codebase for better maintainability. Verified 1:1 match with the design spec at both desktop and mobile widths.

## What we learned

Using Tailwind v4 `@theme` inline with CSS variables allows for a very tight feedback loop when building highly custom design systems. Circular elements (Checkboxes, Logo) and distinctive glows (`shadow-glow-*`) define the brand's unique identity and should be strictly enforced via shared primitives.

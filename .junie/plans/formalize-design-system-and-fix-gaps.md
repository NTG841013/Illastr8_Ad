---
sessionId: session-261213-122520-foo3
---

# Requirements

### Overview & Goals
The goal is to formalize the recently built design system by providing the required documentation in the `prompts/` directory and `AGENTS.md`, while simultaneously fixing visual gaps identified between the current implementation and the original design spec (`illastr8ad_design_system.png`).

### Scope
- **Documentation**: Creating the official design system plan and indexing it.
- **Project Memory**: Updating `AGENTS.md` with the verified brand tokens.
- **Component Refinement**: Promoting local components to shared primitives.
- **Visual Accuracy**: Fixing missing sections (Hero image, Image Styles) and refining existing components (Checkbox, Logo).
- **Responsive**: Ensuring the system works on mobile (390px) as well as desktop (1440px).

### User Stories
- As a developer, I want to have a clear reference of the design system tokens in `AGENTS.md` so that I don't use raw colors or radii.
- As a user, I want the UI to match the high-quality design spec exactly, including the distinctive glows and typography.
- As a maintainer, I want all UI primitives to be in `components/ui/` for reusability.

# Technical Design
### Current Implementation
The design system is currently implemented in:
- `app/globals.css`: Tailwind v4 theme tokens.
- `components/ui/`: Core primitives (`Button`, `Pill`, `Input`, etc.).
- `app/dev/design-system/page.tsx`: A gallery page.

### Key Decisions
- **Placeholder Strategy**: Use high-quality Unsplash/Picsum placeholders for perfume bottles and models as per `AGENTS.md`.
- **Circular Checkbox**: Override standard patterns to match the playful brand identity.
- **Shared Primitives**: Extract `IconButton` and common layout helpers to `components/ui/`.

### Proposed Changes
- **Design Section (per AGENTS.md)**:
    - **Principle**: Atomic theme tokens as the single source of truth for all visual properties.
    - **Data**: No database changes involved in this task.
    - **Flow**: Static gallery page rendering reusable components themed via CSS variables.
    - **Invariants**: Touches UI consistency; ensures no raw hex values are used.
    - **Failure modes**: CSS token missing or invalid; handled by fallback colors in Tailwind.
    - **Trade-offs**: Chose Tailwind v4 `@theme` over CSS-in-JS for performance and native Next.js support.
- **File Structure**:
    - `components/ui/icon-button.tsx`: New component.
    - `prompts/01-design-system.md`: The official project plan.
    - `prompts/README.md`: Plan index.
- **Style Fixes**:
    - Update `Checkbox` to `rounded-full`.
    - Adjust `Button` shadows to use `shadow-glow-*` tokens.
    - Refine `Logo` dimensions.

### Risks
- **Turbopack CSS Cache**: May require a manual restart of `npm run dev` after changing `@theme` tokens.

# Testing

### Validation Approach
- **Visual Comparison**: Side-by-side comparison of `http://localhost:3000/dev/design-system` with the reference image at both 1440px and 390px.
- **Invariant Check**: Verify that no raw color values exist outside of `app/globals.css`.

### Key Scenarios
- **Responsive Layout**: Check that the 2-column grid collapses gracefully to 1 column on 390px.
- **Component States**: Verify hover, focus, and disabled states for all buttons and inputs match the spec.
- **Glow Shadows**: Confirm that `shadow-glow-lime`, `shadow-glow-pink`, and `shadow-glow-cobalt` are visible and match the opacity/blur of the design.

# Delivery Steps

### ✓ Step 1: Document design system and update project memory
Establish a single source of truth for the design system as required by `AGENTS.md`.

- Create `prompts/01-design-system.md` using `prompts/TEMPLATE.md`.
- Document all theme tokens (Chalk, Ink, Cobalt, Pink, Lime) and typography choices (Unbounded, Recursive).
- Map every design value to a token as per the "Building from designs" rule.
- Create `prompts/README.md` to index the new plan.
- Update `AGENTS.md` with the official design system tokens.

### ✓ Step 2: Refactor shared UI primitives
Clean up the implementation by moving local components to the shared library.

- Extract `IconButton` from `app/dev/design-system/page.tsx` to `components/ui/icon-button.tsx`.
- Refactor existing components in `components/ui/` to ensure they use `forwardRef` and `cn` utility correctly.

### ✓ Step 3: Implement missing Hero and Navigation sections
Match the top-level layout and navigation of the design spec.

- Add the Hero section with a perfume bottle placeholder (Unsplash) and large "Design System" headline.
- Implement the vertical navigation bar ("TOKENS", "COMPONENTS", etc.) as shown in the spec.
- Refine the header logo capsules (taller/thinner) and the credit pill styling.

### ✓ Step 4: Fix component gaps and add Image Styles section
Ensure all components match the spec and add the missing styles showcase.

- Update `Checkbox` to `rounded-full` and ensure correct cobalt/chalk color states.
- Implement the "IMAGE STYLES" section showcasing different AI generation variants.
- Adjust grid gaps and padding to strictly follow the 8pt spacing system.
- Fix barcode elements to match the varying widths in the spec.

### ✓ Step 5: Final verification and responsive check
Perform final checks to ensure compliance with all design invariants.

- Verify the gallery page at 1440px (Desktop) and 390px (Mobile) widths.
- Ensure all "glow" shadows are correctly applied to interactive states.
- Run `npm run typecheck` and `npm run build` to ensure no regressions.

### ✓ Step 6: Fix regressions and implement States gallery
Address remaining visual gaps and add the missing component states documentation.

- Refine corner brackets with larger radii to match the design spec.
- Redesign the vertical Hero flourish to look like a barcode rather than a ruler.
- Increase width and variability of barcode elements to look natural.
- Implement the "STATES" section from image @5.png, covering all interactive states for buttons, inputs, and checkboxes.
- Perform a final 1:1 visual audit and responsive check.
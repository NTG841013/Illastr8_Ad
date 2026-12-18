# 03 · Authentication

Status: done

**Request:** 
Add sign in and sign up with Clerk using the clerk skills. Build both pages from the attached designs with Clerk's own components styled with our tokens, with email and password and Continue with Google.
Send signed out visitors to sign in on every page except pricing, check the user again inside every serve action, and add an account menu at the bottom of the sidebar.

## Goal

Visitors can sign up and sign in to Illastr8Ad via email/password or Google. Signed-out users are redirected to the sign-in page when accessing protected routes. Signed-in users see their account profile and can sign out from the sidebar.

## Out of scope

- Database persistence of user profiles (handled by Clerk, `User` row insertion is for a later data-model plan).
- Organization/Team support (Free/Pro personal plans only).

## Decisions

- **Use `proxy.ts`** for the Next.js 16 middleware layer to handle redirects.
- **Custom Pages** at `/sign-in` and `/sign-up` using Clerk's `<SignIn />` and `<SignUp />` components.
- **Styling** with `clerk-custom-ui` patterns, mapping `AGENTS.md` tokens (Chalk, Ink, Cobalt, Pink, Lime) to Clerk's `appearance` prop.
- **`requireUserId()` in `lib/auth.ts`** as the source of truth for server-side auth checks.
- **Placeholder images** (Perfume for sign-in, Headphones for sign-up) from Unsplash to match design intent.

## Context

- `clerk-setup` skill
- `clerk-nextjs-patterns` skill
- `clerk-custom-ui` skill
- Next.js 16 `proxy.ts` docs
- `AGENTS.md` (Brand, Identity, Design Invariants)

## Design

- **Principle:** Centralized authentication gate with optimistic proxy-level redirects and strict server-side verification.
- **Data:** No database changes in this plan.
- **Flow:**
  1. Visitor hits `/studio`.
  2. `proxy.ts` detects signed-out state and no public route match.
  3. [Network call] Proxy redirects to `/sign-in`.
  4. Visitor signs in with Google or Email. [Network call to Clerk].
  5. Clerk redirects back to `/studio`.
- **Invariants:** 
  1. Ownership: `requireUserId()` is ready for use in all future data reads.
- **Failure modes:** 
  1. Clerk down: Page fails to load auth components.
  2. Redirect loop: Handled by excluding `/sign-in` and `/sign-up` from the proxy redirect.
- **Trade-offs:** 
  - Using Clerk's pre-built components vs. building custom forms with Clerk hooks. Pre-built is faster and matches design requirements for this stage.

## Cost

- 0 Cloudinary credits.
- 0 Generations.

## Steps

- [x] 1. Create `lib/auth.ts` with `requireUserId()`. (check: file exists and exports the function)
- [x] 2. Update `proxy.ts` with public route allowlist. (check: `pricing`, `sign-in`, `sign-up` are public)
- [x] 3. Create `components/auth-layout.tsx` for shared two-column auth design. (check: responsive layout with image side)
- [x] 4. Implement `app/sign-in/[[...sign-in]]/page.tsx` with Clerk `<SignIn />` and custom appearance. (check: matches design, Google + Email)
- [x] 5. Implement `app/sign-up/[[...sign-up]]/page.tsx` with Clerk `<SignUp />` and custom appearance. (check: matches design, Google + Email)
- [x] 6. Update `components/studio/sidebar.tsx` to add `UserButton` at the bottom. (check: appears in sidebar, opens Clerk menu)
- [x] 7. Update `components/header.tsx` to replace mock user with Clerk components if applicable (plan: keep header as is but ensure it links to profile).
- [x] 8. Refactor all protected pages to use `requireUserId()` server-side.
- [x] 9. Create public `/pricing` page.

## Files

- Create: `lib/auth.ts`, `components/auth-layout.tsx`
- Change: `proxy.ts`, `app/sign-in/[[...sign-in]]/page.tsx`, `app/sign-up/[[...sign-up]]/page.tsx`, `components/studio/sidebar.tsx`

## Acceptance criteria

- WHEN a signed-out user visits `/studio` THE APP SHALL redirect to `/sign-in`.
- WHEN a signed-out user visits `/pricing` THE APP SHALL NOT redirect.
- WHEN a user signs in THE APP SHALL redirect them to `/studio`.
- THE Sign-In and Sign-Up pages SHALL match the provided designs in layout and color tokens.

## Verification

- `npx clerk doctor` passes.
- Test redirect: Visit `/studio` in Incognito. Expected: Redirect to `/sign-in`.
- Test public: Visit `/pricing` (or create a dummy pricing page). Expected: 200 OK.
- Test sign-in: Use a test Google account or Clerk test user. Expected: Redirect to `/studio` after success.
- Visual check: Screenshots at 1440px and 390px for auth pages.

## Risks and open questions

- Exact appearance mapping for Clerk components to match "Ink" inputs and "Lime" buttons might require fine-grained CSS overrides if `appearance` prop is insufficient.
- Next.js 16 `proxy.ts` interaction with `@clerk/nextjs` 7 `clerkMiddleware`.

## Result

(To be filled)

## What we learned

(To be filled)

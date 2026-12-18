import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export interface AuthContext {
  userId: string;
  orgId: string | null;
  orgSlug: string | null;
  orgRole: string | null;
}

/**
 * Ensures the user is authenticated and returns their Clerk user ID.
 * Redirects to sign-in if not authenticated.
 * Should be called at the start of pages, layouts, route handlers, and server actions.
 */
export async function requireUserId(): Promise<string> {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }
  return userId;
}

/**
 * Ensures the user is authenticated and returns the full auth & workspace context.
 * Redirects to sign-in if not authenticated.
 */
export async function requireAuthContext(): Promise<AuthContext> {
  const { userId, orgId, orgSlug, orgRole } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }
  return {
    userId,
    orgId: orgId ?? null,
    orgSlug: orgSlug ?? null,
    orgRole: orgRole ?? null,
  };
}

/**
 * Returns the Clerk user ID if the user is authenticated, otherwise null.
 */
export async function getAuthUser(): Promise<string | null> {
  const { userId } = await auth();
  return userId ?? null;
}

/**
 * Returns the auth and workspace context if authenticated, otherwise nulls.
 */
export async function getAuthContext(): Promise<{
  userId: string | null;
  orgId: string | null;
  orgSlug: string | null;
  orgRole: string | null;
}> {
  const { userId, orgId, orgSlug, orgRole } = await auth();
  return {
    userId: userId ?? null,
    orgId: orgId ?? null,
    orgSlug: orgSlug ?? null,
    orgRole: orgRole ?? null,
  };
}

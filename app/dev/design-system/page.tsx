import { requireUserId } from "@/lib/auth";
import { DesignSystemClient } from "./client";
import { Suspense } from "react";

async function AuthenticatedDesignSystem() {
  await requireUserId();
  return <DesignSystemClient />;
}

export default function DesignSystemPage() {
  return (
    <Suspense>
      <AuthenticatedDesignSystem />
    </Suspense>
  );
}

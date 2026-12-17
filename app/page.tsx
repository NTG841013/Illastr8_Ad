import { LandingClient } from "./landing-client";
import { Suspense } from "react";

export default function Home() {
  return (
    <Suspense>
      <LandingClient />
    </Suspense>
  );
}

import { CustomSignUp } from "@/components/auth/custom-sign-up";
import { AuthLayout } from "@/components/auth-layout";
import { Pill } from "@/components/ui/pill";
import { Suspense } from "react";

export default async function SignUpPage() {
  return (
    <AuthLayout
      imageSrc="/samples/9.png"
      imageAlt="Product Ad Sample"
      imageOnRight={false}
      overlay={
        <div className="absolute bottom-8 left-8">
          <div className="bg-white p-5 rounded-2xl border border-ink/10 shadow-sm max-w-[240px]">
            <p className="font-body font-medium text-sm text-ink leading-tight">
              Professional product ads in seconds with our AI studio
            </p>
            <div className="mt-4 w-12 h-1 bg-cobalt" />
          </div>
        </div>
      }
    >
      <div className="flex flex-col items-start min-h-0 w-full max-w-[440px] mx-auto py-1">
        <Pill variant="pink" className="mb-1">
          SIGN UP
        </Pill>

        <h1 className="font-headline font-bold text-2xl md:text-3xl text-ink tracking-normal mb-1 leading-[1.1]">
          Create <br /> Your <br /> Account
        </h1>

        <p className="text-ink font-bold text-sm mb-20 leading-relaxed">
          Start creating polished product ads <br /> in minutes with AI.
        </p>
        
        <Suspense fallback={<div className="w-full h-96 animate-pulse bg-ink/5 rounded-3xl" />}>
          <CustomSignUp />
        </Suspense>
      </div>
    </AuthLayout>
  );
}

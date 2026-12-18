import { CustomSignIn } from "@/components/auth/custom-sign-in";
import { AuthLayout } from "@/components/auth-layout";
import { Pill } from "@/components/ui/pill";
import { Suspense } from "react";

export default async function SignInPage() {
  return (
    <AuthLayout
      imageSrc="/samples/5.png"
      imageAlt="Product Ad Sample"
      overlay={
        <div className="absolute top-8 right-8">
          <div className="bg-white p-5 rounded-2xl border border-ink/10 shadow-sm max-w-[240px]">
            <p className="font-body font-medium text-sm text-ink leading-tight">
              Turn your products into stunning ads with AI
            </p>
            <div className="mt-4 w-12 h-1 bg-cobalt" />
          </div>
        </div>
      }
    >
      <div className="flex flex-col items-start min-h-0 w-full max-w-[440px] mx-auto py-1">
        <Pill variant="lime" className="mb-1">
          SIGN IN
        </Pill>

        <h1 className="font-headline font-bold text-2xl md:text-3xl text-ink tracking-normal mb-1 leading-[1.1]">
          Continue <br /> with <br /> Illastr8Ad
        </h1>

        <p className="text-ink font-bold text-sm mb-20 leading-relaxed">
          Sign in to create, edit, and generate <br /> product ads with AI.
        </p>
        
        <Suspense fallback={<div className="w-full h-96 animate-pulse bg-ink/5 rounded-3xl" />}>
          <CustomSignIn />
        </Suspense>
      </div>
    </AuthLayout>
  );
}

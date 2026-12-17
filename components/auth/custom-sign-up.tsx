"use client";
import * as React from "react";
import { useSignUp } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Pill } from "@/components/ui/pill";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";

export function CustomSignUp() {
  const { signUp, fetchStatus } = useSignUp();
  const router = useRouter();
  const [showPassword, setShowPassword] = React.useState(false);
  const [isPending, setIsPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [verifying, setVerifying] = React.useState(false);

  if (!signUp) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isPending) return;

    setIsPending(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      const { error: signUpError } = await signUp.create({
        emailAddress: email,
        password,
      });

      if (signUpError) {
        setError(signUpError.longMessage || signUpError.message || "An error occurred");
        setIsPending(false);
        return;
      }

      const { error: verError } = await signUp.verifications.sendEmailCode();
      if (verError) {
        setError(verError.longMessage || verError.message || "An error occurred");
        setIsPending(false);
        return;
      }

      setVerifying(true);
      setIsPending(false);
    } catch (err: unknown) {
      console.error(err);
      const error = err as { errors?: { longMessage?: string }[]; message?: string };
      setError(error.errors?.[0]?.longMessage || error.message || "An error occurred");
      setIsPending(false);
    }
  };

  const handleVerify = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isPending) return;

    setIsPending(true);
    setError(null);
    const formData = new FormData(e.currentTarget);
    const code = formData.get("code") as string;

    try {
      const { error: verError } = await signUp.verifications.verifyEmailCode({
        code,
      });

      if (verError) {
        setError(verError.longMessage || verError.message || "An error occurred");
        setIsPending(false);
        return;
      }

      if (signUp.status === "complete") {
        await signUp.finalize({
          navigate: ({ decorateUrl }) => {
            const url = decorateUrl("/");
            if (url.startsWith("http")) {
              window.location.href = url;
            } else {
              router.push(url);
            }
          },
        });
      } else {
        console.log("Sign up status:", signUp.status);
        setIsPending(false);
      }
    } catch (err: unknown) {
      console.error(err);
      const error = err as { errors?: { longMessage?: string }[]; message?: string };
      setError(error.errors?.[0]?.longMessage || error.message || "An error occurred");
      setIsPending(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      await signUp.sso({
        strategy: "oauth_google",
        redirectUrl: "/",
        redirectCallbackUrl: "/sso-callback",
      });
    } catch (err: unknown) {
      console.error(err);
    }
  };

  if (verifying) {
    return (
      <div className="w-full flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="mb-4">
          <div className="w-10 h-10 bg-pink/10 rounded-2xl flex items-center justify-center mb-2">
            <Mail className="w-5 h-5 text-pink" />
          </div>
          <h2 className="font-headline font-black text-xl text-ink tracking-tighter mb-1 uppercase">
            Verify Email
          </h2>
          <p className="text-ink/40 font-bold text-sm leading-relaxed">
            We sent a 6-digit code to your email. <br /> Enter it below to continue.
          </p>
        </div>

        <form onSubmit={handleVerify} className="flex flex-col gap-2">
          {error && (
            <div className="bg-pink/10 border border-pink/20 p-2 rounded-2xl mb-1">
              <p className="text-[10px] font-black uppercase text-pink tracking-[0.1em]">
                {error}
              </p>
            </div>
          )}
          
          <Input
            name="code"
            type="text"
            placeholder="Verification code"
            required
            className="h-[48px] px-8 border-ink text-sm font-bold text-center tracking-[0.5em] placeholder:tracking-normal placeholder:text-ink/20 focus-visible:ring-cobalt focus-visible:ring-offset-0"
          />

          <Button
            type="submit"
            disabled={isPending || fetchStatus === "fetching"}
            className="h-[44px] rounded-full bg-pink text-white font-bold text-base border-2 border-white/30 shadow-glow-pink hover:opacity-90 transition-all mt-2"
          >
            {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Account"}
          </Button>

          <button
            type="button"
            onClick={() => signUp.verifications.sendEmailCode()}
            className="text-[10px] font-black uppercase tracking-[0.1em] text-ink/40 hover:text-ink transition-colors mt-2 text-center w-full"
          >
            I didn&apos;t get a code
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col h-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {error && (
          <div className="bg-pink/10 border border-pink/20 p-2 rounded-2xl mb-1">
            <p className="text-[10px] font-black uppercase text-pink tracking-[0.1em]">
              {error}
            </p>
          </div>
        )}
        
        <div className="space-y-6">
          <div className="relative">
            <Input
              name="email"
              type="email"
              placeholder="Email address"
              required
              className="h-[48px] px-8 border-ink text-sm font-bold pl-14 placeholder:text-ink/20 focus-visible:ring-cobalt focus-visible:ring-offset-0"
              icon={<Mail className="w-5 h-5 ml-4 text-ink/20" />}
            />
          </div>

          <div className="relative">
            <Input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              required
              className="h-[48px] px-8 border-ink text-sm font-bold pl-14 pr-14 placeholder:text-ink/20 focus-visible:ring-cobalt focus-visible:ring-offset-0"
              icon={<Lock className="w-5 h-5 ml-4 text-ink/20" />}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-6 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink transition-colors"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div className="mt-1 flex items-start gap-3">
          <Checkbox id="terms" className="mt-1 h-4 w-4" required />
          <p className="text-[10px] font-bold text-ink/40 leading-relaxed uppercase tracking-widest">
            I agree to the <span className="text-pink underline font-bold">Terms of Service</span> and <span className="text-pink underline font-bold">Privacy Policy</span>.
          </p>
        </div>

        <Button
          type="submit"
          disabled={isPending || fetchStatus === "fetching"}
          className="h-[44px] rounded-full bg-pink text-white font-bold text-base border-2 border-white/30 shadow-glow-pink hover:opacity-90 transition-all mt-2"
        >
          {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Create Account"}
        </Button>
      </form>

      <div className="my-3 flex items-center gap-4">
        <div className="h-px flex-1 bg-ink/20" />
        <span className="text-[10px] font-bold uppercase text-ink/20 tracking-widest">OR</span>
        <div className="h-px flex-1 bg-ink/20" />
      </div>

      <button
        type="button"
        onClick={handleGoogleSignUp}
        className="h-[44px] rounded-full border border-ink flex items-center justify-center gap-3 px-6 hover:bg-ink/5 transition-all group"
      >
        <svg width="18" height="18" viewBox="0 0 18 18">
          <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.259h2.908c1.702-1.567 2.684-3.874 2.684-6.617z"/>
          <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.183l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
          <path fill="#FBBC05" d="M3.964 10.707c-.18-.54-.282-1.117-.282-1.707s.102-1.167.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z"/>
          <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961l3.007 2.332c.708-2.127 2.692-3.711 5.036-3.711z"/>
        </svg>
        <span className="font-semibold text-sm text-ink">Continue with Google</span>
      </button>

      {/* Captcha */}
      <div id="clerk-captcha" />

      {/* Footer - Pinned near the bottom */}
      <div className="mt-4 pt-4 flex items-center justify-between border-t border-ink/5">
        <span className="text-ink/40 font-bold text-sm">Already have an account?</span>
        <Link href="/sign-in">
          <Pill variant="lime-outline">Sign in</Pill>
        </Link>
      </div>
    </div>
  );
}

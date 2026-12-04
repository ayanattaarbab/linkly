"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowRight, Mail, ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LinklyLogo } from "@/components/brand/logo";

const OTP_LENGTH = 6;

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);

  useEffect(() => {
    const initialEmail = searchParams.get("email") || sessionStorage.getItem("linkly_pending_email") || "";
    if (initialEmail) {
      setEmail(initialEmail);
      sessionStorage.setItem("linkly_pending_email", initialEmail);
    }
  }, [searchParams]);

  useEffect(() => {
    if (resendSeconds <= 0) return;

    const timer = window.setTimeout(() => setResendSeconds((current) => Math.max(0, current - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const canResend = useMemo(() => resendSeconds === 0, [resendSeconds]);

  const sendVerificationCode = async (showToast = true, resend = false) => {
    if (!email.trim()) {
      toast.error("Please enter your email address");
      return false;
    }

    setResending(true);
    try {
      const res = await fetch("/api/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), resend }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to send verification code");
        return false;
      }

      if (showToast) toast.success("A new 6-digit code has been sent to your email.");
      if (resend) {
        setResendSeconds(60);
      }
      return true;
    } catch {
      toast.error("Failed to send a verification code.");
      return false;
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address");
      return;
    }

    if (!/^\d{6}$/.test(code)) {
      toast.error("Enter your 6-digit verification code");
      return;
    }

    try {
      setLoading(true);
      const res = await fetch("/api/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim().toLowerCase(), code }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to verify code");
        return;
      }

      sessionStorage.removeItem("linkly_pending_email");
      sessionStorage.removeItem("linkly_pending_password");
      toast.success("Email verified successfully!");
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!email) return;
    // Intentionally do not auto-send a second OTP on page load.
    // The initial OTP is sent during registration, and resend only occurs when the user clicks the button.
  }, [email]);

  return (
    <div className="min-h-screen bg-canvas flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <LinklyLogo size="lg" />
        <h2 className="mt-6 font-display text-3xl font-extrabold text-ink tracking-tight">
          Verify your email
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          We sent a 6-digit code to your inbox. Enter it below to activate your account.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-xl border border-border rounded-3xl sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <Mail className="w-4 h-4" />
                </div>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12"
                  placeholder="you@example.com"
                  disabled={loading || resending}
                />
              </div>
            </div>

            <div>
              <label htmlFor="otp" className="block text-xs font-bold text-ink uppercase tracking-wider mb-2">
                Verification code
              </label>
              <Input
                id="otp"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={OTP_LENGTH}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH))}
                className="h-12 text-center text-2xl tracking-[0.5em]"
                placeholder="123456"
                disabled={loading}
              />
            </div>

            <Button type="submit" variant="primary" isLoading={loading} className="w-full h-12 font-extrabold text-base rounded-xl shadow-md">
              Verify email <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>

            <div className="flex items-center justify-between gap-3 text-sm">
              <button
                type="button"
                onClick={() => void sendVerificationCode(true, true)}
                disabled={!canResend || resending || loading}
                className="inline-flex items-center gap-2 text-ink/80 hover:text-ink disabled:text-muted-foreground disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-4 h-4 ${resending ? "animate-spin" : ""}`} />
                {canResend ? "Resend code" : `Resend in ${resendSeconds}s`}
              </button>

              <div className="inline-flex items-center gap-2 text-emerald-700">
                <ShieldCheck className="w-4 h-4" />
                Secure verification
              </div>
            </div>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Wrong email? <Link href="/register" className="underline hover:text-ink font-medium">Go back</Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
      <VerifyEmailContent />
    </Suspense>
  );
}

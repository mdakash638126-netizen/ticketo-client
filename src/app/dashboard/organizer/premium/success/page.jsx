
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function PremiumSuccessPage() {
  const { data: session, isPending } = authClient.useSession();

  const [status, setStatus] = useState("checking");

  const organizerEmail = session?.user?.email;

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    if (isPending || !organizerEmail) return;

    let cancelled = false;
    let attempts = 0;
    let timer;

    const checkStatus = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/users/premium/${encodeURIComponent(organizerEmail)}`
        );

        const data = await response.json();

        if (cancelled) return;

        if (response.ok && data.isPremium === true) {
          setStatus("success");
          return;
        }

        attempts += 1;

        if (attempts >= 15) {
          setStatus("pending");
          return;
        }

        timer = setTimeout(checkStatus, 2000);
      } catch (error) {
        console.error("PREMIUM VERIFICATION ERROR:", error);

        attempts += 1;

        if (attempts >= 15) {
          setStatus("pending");
          return;
        }

        timer = setTimeout(checkStatus, 2000);
      }
    };

    checkStatus();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isPending, organizerEmail, API_URL]);

  if (isPending || status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <h2 className="mt-5 text-xl font-bold">
            Verifying Your Payment...
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Please wait while we confirm your Premium activation.
          </p>
        </div>
      </div>
    );
  }

  if (!organizerEmail) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-center text-white">
        Please login to check your Premium status.
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-5 text-white">
      <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900 p-8 text-center shadow-2xl">
        {status === "success" ? (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10 text-4xl text-green-400">
              ✓
            </div>

            <h1 className="mt-6 text-3xl font-bold text-green-400">
              Payment Successful!
            </h1>

            <p className="mt-4 text-slate-300">
              Your Ticketo Premium account is now active.
            </p>

            <p className="mt-2 text-sm text-slate-400">
              You can now create unlimited events.
            </p>

            <Link
              href="/dashboard/organizer/events"
              className="mt-8 inline-block w-full rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 py-4 font-bold text-white"
            >
              Go to My Events
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-yellow-500/10 text-4xl text-yellow-400">
              !
            </div>

            <h1 className="mt-6 text-2xl font-bold">
              Payment Verification Pending
            </h1>

            <p className="mt-4 text-sm leading-6 text-slate-400">
              Stripe has returned you to Ticketo, but Premium activation
              has not yet been confirmed. Please wait and refresh your
              Events page shortly. If the payment was completed but
              Premium remains inactive, contact support.
            </p>

            <Link
              href="/dashboard/organizer/events"
              className="mt-8 inline-block w-full rounded-xl border border-white/10 px-6 py-4 font-bold text-white hover:bg-white/5"
            >
              Return to My Events
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

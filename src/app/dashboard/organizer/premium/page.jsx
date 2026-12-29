
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function PremiumPage() {
  const { data: session, isPending } = authClient.useSession();

  const [loading, setLoading] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  const organizerEmail = session?.user?.email;

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    if (isPending) return;

    if (!organizerEmail) {
      setChecking(false);
      return;
    }

    const checkPremium = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/users/premium/${encodeURIComponent(organizerEmail)}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not check Premium status.");
        }

        setIsPremium(data.isPremium === true);
      } catch (err) {
        setError(err.message);
      } finally {
        setChecking(false);
      }
    };

    checkPremium();
  }, [isPending, organizerEmail, API_URL]);

  const handleUpgrade = async () => {
    if (!organizerEmail) {
      setError("Please login first.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/stripe/create-premium-checkout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            organizerEmail,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to start payment.");
      }

      if (!data.url) {
        throw new Error("Stripe Checkout URL was not returned.");
      }

      window.location.href = data.url;
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (isPending || checking) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-white">
        Loading Premium...
      </div>
    );
  }

  if (!organizerEmail) {
    return (
      <div className="p-8 text-center text-white">
        Please login first.
      </div>
    );
  }

  return (
    <div className="min-h-screen px-5 py-12 text-white">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Link
            href="/dashboard/organizer/events"
            className="text-sm text-slate-400 transition hover:text-white"
          >
            ← Back to My Events
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/70 shadow-2xl">
          <div className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 px-6 py-12 text-center">
            <span className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-bold">
              TICKETO PREMIUM
            </span>

            <h1 className="mt-6 text-3xl font-extrabold md:text-5xl">
              Unlock Unlimited Events
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm text-white/80 md:text-base">
              Grow your event business with Ticketo Premium.
              Create and manage unlimited events.
            </p>
          </div>

          <div className="p-6 md:p-10">
            {isPremium ? (
              <div className="py-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-3xl text-green-400">
                  ✓
                </div>

                <h2 className="mt-5 text-2xl font-bold text-green-400">
                  You are already Premium!
                </h2>

                <p className="mt-3 text-slate-400">
                  Your account has unlimited event creation access.
                </p>

                <Link
                  href="/dashboard/organizer/events"
                  className="mt-7 inline-block rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-7 py-3 font-bold text-white"
                >
                  Manage My Events
                </Link>
              </div>
            ) : (
              <>
                <div className="text-center">
                  <p className="text-sm font-semibold uppercase tracking-widest text-slate-400">
                    One-time payment
                  </p>

                  <div className="mt-3 flex items-center justify-center gap-2">
                    <span className="text-5xl font-extrabold">$49</span>
                    <span className="text-slate-400">USD</span>
                  </div>

                  <p className="mt-2 text-sm text-slate-400">
                    Pay once and unlock unlimited event creation.
                  </p>
                </div>

                <div className="mx-auto mt-9 max-w-xl space-y-4">
                  {[
                    "Unlimited Event Creation",
                    "Create and manage your events",
                    "No three-event free limit",
                    "Premium Organizer Account",
                    "Secure Stripe Checkout",
                  ].map((feature) => (
                    <div
                      key={feature}
                      className="flex items-center gap-3 rounded-xl border border-white/5 bg-white/[0.03] p-4"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-500/10 text-sm text-green-400">
                        ✓
                      </span>

                      <span className="text-sm text-slate-200">
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>

                {error && (
                  <div className="mx-auto mt-6 max-w-xl rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">
                    {error}
                  </div>
                )}

                <div className="mt-9 text-center">
                  <button
                    onClick={handleUpgrade}
                    disabled={loading}
                    className="w-full max-w-xl rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-8 py-4 text-base font-bold text-white shadow-lg transition hover:scale-[1.01] hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading
                      ? "Redirecting to Stripe..."
                      : "Upgrade to Premium — $49"}
                  </button>

                  <p className="mt-4 text-xs text-slate-500">
                    Secure payment powered by Stripe.
                    One-time payment. No recurring subscription.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

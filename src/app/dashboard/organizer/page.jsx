
"use client";

import { useEffect, useState } from "react";
import { Card, Button } from "@heroui/react";
import { useRouter } from "next/navigation";

import {
  FaCalendarAlt,
  FaUsers,
  FaDollarSign,
  FaCrown,
  FaTicketAlt,
} from "react-icons/fa";

import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const OrganizerOverviewItems = () => {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const organizerEmail = session?.user?.email;

  const [stats, setStats] = useState({
    totalEvents: 0,
    totalAttendees: 0,
    totalSoldTickets: 0,
    totalRevenue: 0,
  });

  const [isPremium, setIsPremium] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!organizerEmail) {
      setLoading(false);
      setError("Organizer account not found. Please login again.");
      return;
    }

    let isActive = true;

    const fetchOverviewData = async () => {
      try {
        setLoading(true);
        setError("");

        const encodedEmail = encodeURIComponent(organizerEmail);

        const [overviewResponse, premiumResponse] =
          await Promise.all([
            fetch(
              `${API_URL}/api/organizer/overview/${encodedEmail}`,
              { cache: "no-store" }
            ),
            fetch(
              `${API_URL}/api/users/premium/${encodedEmail}`,
              { cache: "no-store" }
            ),
          ]);

        if (!overviewResponse.ok) {
          throw new Error("Failed to load organizer overview.");
        }

        const overviewData = await overviewResponse.json();

        if (!isActive) return;

        setStats({
          totalEvents: Number(overviewData.totalEvents) || 0,
          totalAttendees: Number(overviewData.totalAttendees) || 0,
          totalSoldTickets: Number(overviewData.totalSoldTickets) || 0,
          totalRevenue: Number(overviewData.totalRevenue) || 0,
        });

        if (premiumResponse.ok) {
          const premiumData = await premiumResponse.json();

          if (!isActive) return;

          setIsPremium(premiumData.isPremium === true);
        } else {
          setIsPremium(false);
        }
      } catch (error) {
        console.error("Organizer overview error:", error);

        if (isActive) {
          setError(error.message || "Something went wrong.");
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    fetchOverviewData();

    return () => {
      isActive = false;
    };
  }, [organizerEmail, isPending]);

  const statCards = [
    {
      title: "Total Hosted Events",
      value: stats.totalEvents,
      icon: <FaCalendarAlt size={24} />,
      iconStyle:
        "border-pink-500/20 bg-pink-500/10 text-pink-400",
    },
    {
      title: "Total Attendees",
      value: stats.totalAttendees,
      icon: <FaUsers size={24} />,
      iconStyle:
        "border-indigo-500/20 bg-indigo-500/10 text-indigo-400",
    },
    {
      title: "Total Sold Tickets",
      value: stats.totalSoldTickets,
      icon: <FaTicketAlt size={24} />,
      iconStyle:
        "border-blue-500/20 bg-blue-500/10 text-blue-400",
    },
    {
      title: "Accumulated Revenue",
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: <FaDollarSign size={24} />,
      iconStyle:
        "border-green-500/20 bg-green-500/10 text-green-400",
    },
  ];

  return (
    <div className="mt-6 space-y-6">
      {error && (
        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((item) => (
          <Card
            key={item.title}
            className="glass border border-white/5"
            radius="lg"
          >
            <div className="flex flex-row items-center justify-between p-6">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {item.title}
                </span>

                <h2 className="text-3xl font-extrabold text-white">
                  {loading ? "..." : item.value}
                </h2>
              </div>

              <div
                className={`rounded-2xl border p-3.5 ${item.iconStyle}`}
              >
                {item.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Premium Upgrade */}
      {!loading && isPremium === false && (
        <Card
          className="relative overflow-hidden border border-yellow-500/20 bg-gradient-to-r from-yellow-500/5 via-amber-600/5 to-transparent"
          radius="lg"
        >
          <div className="z-10 flex flex-col items-center justify-between gap-6 p-8 md:flex-row">
            <div className="space-y-2">
              <h3 className="flex items-center gap-2 text-xl font-bold text-white">
                <FaCrown className="text-yellow-400" />
                Unlock Unlimited Event Creation
              </h3>

              <p className="max-w-xl text-xs leading-relaxed text-slate-400">
                Standard organizer accounts are limited to{" "}
                <strong>3 events</strong>. Upgrade to our Premium
                Package for <strong>$49.00</strong> to host
                unlimited events.
              </p>
            </div>

            <Button
              onPress={() =>
                router.push("/dashboard/organizer/premium")
              }
              className="h-11 shrink-0 bg-yellow-500 px-6 font-bold text-slate-950 shadow-lg shadow-yellow-500/10 hover:bg-yellow-400"
            >
              Upgrade to Premium
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};

export default OrganizerOverviewItems;

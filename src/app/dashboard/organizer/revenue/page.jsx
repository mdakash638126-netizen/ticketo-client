
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  FaDollarSign,
  FaTicketAlt,
  FaCalendarCheck,
  FaChartLine,
  FaChartBar,
  FaSyncAlt,
} from "react-icons/fa";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

const RevenuePage = () => {
  const { data: session, isPending } = authClient.useSession();

  const email = session?.user?.email;

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchRevenueData = useCallback(async () => {
    if (!email) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API}/api/organizer/bookings/${encodeURIComponent(email)}`,
        { cache: "no-store" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load revenue data");
      }

      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Revenue fetch error:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    if (!isPending && email) {
      fetchRevenueData();
    }

    if (!isPending && !email) {
      setLoading(false);
    }
  }, [email, isPending, fetchRevenueData]);

  // Calculate analytics from paid bookings
  const totalBookings = bookings.length;

  const totalTickets = bookings.reduce(
    (total, booking) => total + Number(booking.quantity || 0),
    0
  );

  const totalRevenue = bookings.reduce(
    (total, booking) => total + Number(booking.amount || 0),
    0
  );

  // Event-wise revenue
  const eventMap = new Map();

  bookings.forEach((booking) => {
    const eventId = booking.eventId || booking.evetId || booking.eventTitle;

    if (!eventMap.has(eventId)) {
      eventMap.set(eventId, {
        eventId,
        eventTitle: booking.eventTitle || "Untitled Event",
        totalBookings: 0,
        totalTickets: 0,
        totalRevenue: 0,
      });
    }

    const event = eventMap.get(eventId);

    event.totalBookings += 1;
    event.totalTickets += Number(booking.quantity || 0);
    event.totalRevenue += Number(booking.amount || 0);
  });

  const eventAnalytics = Array.from(eventMap.values()).sort(
    (a, b) => b.totalRevenue - a.totalRevenue
  );

  const maxRevenue = Math.max(
    ...eventAnalytics.map((event) => event.totalRevenue),
    1
  );

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(amount || 0);

  const stats = [
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      icon: <FaDollarSign />,
      color: "text-green-400",
      bg: "bg-green-500/10",
    },
    {
      title: "Tickets Sold",
      value: totalTickets.toLocaleString(),
      icon: <FaTicketAlt />,
      color: "text-pink-400",
      bg: "bg-pink-500/10",
    },
    {
      title: "Total Bookings",
      value: totalBookings.toLocaleString(),
      icon: <FaCalendarCheck />,
      color: "text-violet-400",
      bg: "bg-violet-500/10",
    },
    {
      title: "Events with Sales",
      value: eventAnalytics.length.toLocaleString(),
      icon: <FaChartLine />,
      color: "text-blue-400",
      bg: "bg-blue-500/10",
    },
  ];

  if (isPending || loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#080914] text-white">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-pink-500 border-t-transparent" />
          <p className="mt-4 text-sm text-slate-400">
            Loading revenue analytics...
          </p>
        </div>
      </div>
    );
  }

  if (!email) {
    return (
      <div className="min-h-screen bg-[#080914] p-6 text-white">
        Please log in to view revenue analytics.
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#080914] p-4 text-white md:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">
            Revenue & Analytics
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Track your event revenue, ticket sales and booking performance.
          </p>
        </div>

        <button
          onClick={fetchRevenueData}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#171717] px-4 py-2.5 text-sm font-medium text-white transition hover:border-pink-500/50 hover:bg-white/5 disabled:opacity-50"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
          <button
            onClick={fetchRevenueData}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-2xl border border-white/10 bg-[#171717] p-5 transition hover:border-pink-500/30"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{stat.title}</p>

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-xl text-lg ${stat.bg} ${stat.color}`}
              >
                {stat.icon}
              </div>
            </div>

            <h2 className="mt-5 text-2xl font-bold text-white">
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Revenue Analytics */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* Revenue Chart */}
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-5 xl:col-span-2">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-lg bg-pink-500/10 p-3 text-pink-400">
              <FaChartBar />
            </div>

            <div>
              <h2 className="text-lg font-semibold">
                Event Revenue Overview
              </h2>
              <p className="text-sm text-slate-400">
                Revenue generated by each event
              </p>
            </div>
          </div>

          {eventAnalytics.length === 0 ? (
            <div className="flex min-h-52 items-center justify-center text-center">
              <div>
                <FaChartBar className="mx-auto text-4xl text-slate-600" />
                <p className="mt-3 text-sm text-slate-400">
                  No revenue data available yet.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {eventAnalytics.map((event) => (
                <div key={event.eventId}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-medium text-slate-200">
                      {event.eventTitle}
                    </p>
                    <p className="shrink-0 text-sm font-bold text-green-400">
                      {formatCurrency(event.totalRevenue)}
                    </p>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-[#080914]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-500 to-violet-600 transition-all duration-500"
                      style={{
                        width: `${Math.max(
                          (event.totalRevenue / maxRevenue) * 100,
                          2
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sales Summary */}
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-5">
          <h2 className="text-lg font-semibold">Sales Summary</h2>
          <p className="mt-1 text-sm text-slate-400">
            Your overall ticket sales
          </p>

          <div className="mt-6 space-y-5">
            <div className="rounded-xl bg-[#080914] p-4">
              <p className="text-sm text-slate-400">Total Revenue</p>
              <h3 className="mt-2 text-2xl font-bold text-green-400">
                {formatCurrency(totalRevenue)}
              </h3>
            </div>

            <div className="rounded-xl bg-[#080914] p-4">
              <p className="text-sm text-slate-400">Tickets Sold</p>
              <h3 className="mt-2 text-2xl font-bold text-pink-400">
                {totalTickets}
              </h3>
            </div>

            <div className="rounded-xl bg-[#080914] p-4">
              <p className="text-sm text-slate-400">Average Revenue per Booking</p>
              <h3 className="mt-2 text-2xl font-bold text-violet-400">
                {formatCurrency(
                  totalBookings ? totalRevenue / totalBookings : 0
                )}
              </h3>
            </div>
          </div>
        </div>
      </div>

      {/* Event-wise Revenue Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#171717]">
        <div className="border-b border-white/10 p-5">
          <h2 className="text-lg font-semibold">Event-wise Revenue</h2>
          <p className="mt-1 text-sm text-slate-400">
            Revenue and ticket sales breakdown for your events.
          </p>
        </div>

        {eventAnalytics.length === 0 ? (
          <div className="p-10 text-center">
            <FaChartLine className="mx-auto text-4xl text-slate-600" />
            <p className="mt-3 text-sm text-slate-400">
              No paid bookings found.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#080914] text-slate-400">
                <tr>
                  <th className="px-5 py-4 font-medium">Event Name</th>
                  <th className="px-5 py-4 font-medium">Bookings</th>
                  <th className="px-5 py-4 font-medium">Tickets Sold</th>
                  <th className="px-5 py-4 font-medium">Revenue</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {eventAnalytics.map((event) => (
                  <tr
                    key={event.eventId}
                    className="transition hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-4 font-medium text-white">
                      {event.eventTitle}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {event.totalBookings}
                    </td>

                    <td className="px-5 py-4 text-slate-300">
                      {event.totalTickets}
                    </td>

                    <td className="px-5 py-4 font-semibold text-green-400">
                      {formatCurrency(event.totalRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default RevenuePage;

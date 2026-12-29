
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  FaTicketAlt,
  FaUsers,
  FaDollarSign,
  FaCalendarAlt,
  FaReceipt,
  FaCheckCircle,
  FaSyncAlt,
  FaExclamationCircle,
} from "react-icons/fa";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
)
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export default function BookingsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const email = session?.user?.email;

  const fetchBookings = useCallback(async (isRefresh = false) => {
    if (!email) {
      setBookings([]);
      setLoading(false);
      return;
    }

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await fetch(
        `${API}/api/organizer/bookings/${encodeURIComponent(email)}`,
        {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.message || `Request failed (${response.status})`
        );
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid booking data received from server.");
      }

      setBookings(data);
    } catch (err) {
      console.error("ORGANIZER BOOKINGS ERROR:", err);
      setError(err.message || "Could not load bookings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [email]);

  useEffect(() => {
    if (isPending) return;

    if (!email) {
      setLoading(false);
      return;
    }

    fetchBookings();
  }, [email, isPending, fetchBookings]);

  const totalBookings = bookings.length;

  const totalTickets = bookings.reduce(
    (total, booking) =>
      total + Number(booking.quantity || 0),
    0
  );

  const totalRevenue = bookings.reduce(
    (total, booking) =>
      total + Number(booking.amount || 0),
    0
  );

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatAmount = (amount) =>
    `$${Number(amount || 0).toFixed(2)}`;

  // Loading
  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080914]">
        <div className="h-11 w-11 animate-spin rounded-full border-4 border-white/10 border-t-pink-500" />
      </div>
    );
  }

  // Not logged in
  if (!email) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080914] p-4">
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-8 text-center">
          <FaExclamationCircle className="mx-auto mb-4 text-3xl text-pink-500" />
          <p className="text-slate-300">
            Please login to view your bookings.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-7 bg-[#080914] p-4 text-white md:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
            Bookings
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            View attendees and ticket bookings for your events.
          </p>
        </div>

        <button
          onClick={() => fetchBookings(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#171717] px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-pink-500/40 hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FaSyncAlt className={refreshing ? "animate-spin text-pink-400" : "text-pink-400"} />
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

        {/* Total Bookings */}
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-5 shadow-lg transition hover:border-pink-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">
                Total Bookings
              </p>

              <h2 className="mt-3 text-3xl font-bold text-white">
                {totalBookings}
              </h2>
            </div>

            <div className="rounded-xl bg-pink-500/10 p-4 text-pink-400">
              <FaReceipt size={23} />
            </div>
          </div>

          <div className="mt-4 h-1 w-full rounded-full bg-white/5">
            <div className="h-1 w-2/3 rounded-full bg-gradient-to-r from-pink-500 to-violet-600" />
          </div>
        </div>

        {/* Total Tickets */}
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-5 shadow-lg transition hover:border-violet-500/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">
                Total Tickets Sold
              </p>

              <h2 className="mt-3 text-3xl font-bold text-white">
                {totalTickets}
              </h2>
            </div>

            <div className="rounded-xl bg-violet-500/10 p-4 text-violet-400">
              <FaTicketAlt size={23} />
            </div>
          </div>

          <div className="mt-4 h-1 w-full rounded-full bg-white/5">
            <div className="h-1 w-2/3 rounded-full bg-gradient-to-r from-violet-500 to-purple-600" />
          </div>
        </div>

        {/* Total Revenue */}
        <div className="rounded-2xl border border-white/10 bg-[#171717] p-5 shadow-lg transition hover:border-emerald-500/30 sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-400">
                Total Revenue
              </p>

              <h2 className="mt-3 text-3xl font-bold text-white">
                {formatAmount(totalRevenue)}
              </h2>
            </div>

            <div className="rounded-xl bg-emerald-500/10 p-4 text-emerald-400">
              <FaDollarSign size={23} />
            </div>
          </div>

          <div className="mt-4 h-1 w-full rounded-full bg-white/5">
            <div className="h-1 w-2/3 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500" />
          </div>
        </div>

      </div>

      {/* Error Message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-red-400">
            <FaExclamationCircle />
            <span>{error}</span>
          </div>

          <button
            onClick={() => fetchBookings(true)}
            className="text-sm font-semibold text-red-400 underline hover:text-red-300"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Bookings Section */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#171717] shadow-xl">

        {/* Section Header */}
        <div className="flex flex-col gap-2 border-b border-white/10 p-5 md:p-6">
          <h2 className="text-lg font-bold text-white md:text-xl">
            All Bookings
          </h2>

          <p className="text-sm text-slate-400">
            Successfully purchased event tickets.
          </p>
        </div>

        {/* Empty State */}
        {bookings.length === 0 ? (
          <div className="px-5 py-20 text-center">
            <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border border-pink-500/20 bg-pink-500/10 text-pink-400">
              <FaTicketAlt size={32} />
            </div>

            <h3 className="text-xl font-bold text-white">
              No Bookings Yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-400">
              Attendee bookings for your events will appear here after successful payment.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">

            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="p-5 transition hover:bg-white/[0.02] md:p-6"
              >
                <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">

                  {/* Event and Attendee */}
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-bold text-white">
                      {booking.eventTitle || "Event"}
                    </h3>

                    <div className="mt-4 flex items-center gap-3 text-sm text-slate-300">
                      <FaUsers className="shrink-0 text-pink-400" />

                      <span className="break-all">
                        {booking.attendeeEmail || "N/A"}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center gap-3 text-sm text-slate-400">
                      <FaCalendarAlt className="shrink-0 text-violet-400" />

                      <span>
                        {formatDate(booking.bookingDate)}
                      </span>
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="grid grid-cols-2 gap-5 rounded-xl border border-white/5 bg-[#080914] p-4 sm:grid-cols-3 lg:w-[450px]">

                    <div>
                      <p className="text-xs text-slate-500">
                        Tickets
                      </p>

                      <p className="mt-2 text-lg font-bold text-white">
                        {Number(booking.quantity || 0)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Total Paid
                      </p>

                      <p className="mt-2 text-lg font-bold text-white">
                        {formatAmount(booking.amount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-500">
                        Payment Status
                      </p>

                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-400">
                        <FaCheckCircle />
                        Paid
                      </span>
                    </div>

                  </div>
                </div>

                {/* Transaction ID */}
                <div className="mt-5 border-t border-white/10 pt-4">
                  <p className="text-xs font-medium text-slate-500">
                    Transaction ID
                  </p>

                  <p className="mt-2 break-all text-xs font-medium text-slate-300">
                    {booking.transactionId || "N/A"}
                  </p>
                </div>

              </div>
            ))}

          </div>
        )}

      </div>
    </div>
  );
}

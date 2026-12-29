
"use client";

import { useEffect, useState } from "react";
import {
  FaDollarSign,
  FaTicketAlt,
  FaCalendarAlt,
  FaCreditCard,
} from "react-icons/fa";

import { authClient } from "@/lib/auth-client";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export default function AttendeePage() {
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const [payments, setPayments] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!user?.email) {
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const email = encodeURIComponent(user.email);

        const [paymentRes, bookingRes] = await Promise.all([
          fetch(`${API}/api/payment/${email}`),
          fetch(`${API}/api/events/booking/${email}`),
        ]);

        if (!paymentRes.ok || !bookingRes.ok) {
          throw new Error("Failed to load dashboard information.");
        }

        const paymentData = await paymentRes.json();
        const bookingData = await bookingRes.json();

        const paymentList = Array.isArray(paymentData) ? paymentData : [];
        const bookingList = Array.isArray(bookingData) ? bookingData : [];

        setPayments(paymentList);
        setBookings(bookingList);

        // Paid bookings only
        const paidBookings = bookingList.filter(
          (booking) => booking.paymentStatus === "paid"
        );

        // Fetch event details to calculate upcoming events
        const eventIds = [
          ...new Set(
            paidBookings
              .map((booking) => booking.eventId || booking.evetId)
              .filter(Boolean)
          ),
        ];

        const eventResults = await Promise.all(
          eventIds.map(async (id) => {
            try {
              const response = await fetch(
                `${API}/api/single-events/${id}`
              );

              if (!response.ok) return null;

              const data = await response.json();

              return data?.event || data;
            } catch {
              return null;
            }
          })
        );

        const now = new Date();

        const upcoming = eventResults.filter((event) => {
          if (!event?.date) return false;

          const eventDate = new Date(event.date);

          return (
            !Number.isNaN(eventDate.getTime()) &&
            eventDate >= now &&
            event.status === "approved"
          );
        });

        setUpcomingEvents(upcoming);
      } catch (err) {
        console.error("Dashboard Error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.email, isPending]);

  const paidPayments = payments.filter(
    (payment) => payment.paymentStatus === "paid"
  );

  const paidBookings = bookings.filter(
    (booking) => booking.paymentStatus === "paid"
  );

  const totalSpent = paidPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const totalTickets = paidBookings.reduce(
    (total, booking) => total + Number(booking.quantity || 0),
    0
  );

  const stats = [
    {
      title: "Total Spent",
      value: `$${totalSpent.toFixed(2)}`,
      icon: FaDollarSign,
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
    {
      title: "Total Payments",
      value: paidPayments.length,
      icon: FaCreditCard,
      color: "text-purple-400",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
    },
    {
      title: "Tickets Booked",
      value: totalTickets,
      icon: FaTicketAlt,
      color: "text-pink-400",
      bg: "bg-pink-500/10",
      border: "border-pink-500/20",
    },
    {
      title: "Upcoming Events",
      value: upcomingEvents.length,
      icon: FaCalendarAlt,
      color: "text-indigo-400",
      bg: "bg-indigo-500/10",
      border: "border-indigo-500/20",
    },
  ];

  if (isPending || loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (!user) {
    return (
      <p className="p-6 text-white">
        Please login to view your account overview.
      </p>
    );
  }

  return (
    <div className="max-w-[1500px] mx-auto space-y-8">

      {/* PAGE HEADER */}
      <div className="border-b border-white/[0.07] pb-6">
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
          Account Overview
        </h1>

        <p className="text-slate-400 mt-2">
          Welcome back, {user.name || "Attendee"}! Here's your account activity.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-red-400">
          {error}
        </div>
      )}

      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-[28px] bg-[#171717] border border-white/[0.04] p-7 sm:p-9 flex items-center justify-between min-h-[180px] hover:border-white/10 transition"
            >
              <div>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-wide">
                  {stat.title}
                </p>

                <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3">
                  {stat.value}
                </h2>
              </div>

              <div
                className={`w-[65px] h-[65px] rounded-3xl ${stat.bg} border ${stat.border} flex items-center justify-center`}
              >
                <Icon className={`${stat.color} text-2xl`} />
              </div>
            </div>
          );
        })}
      </div>

      {/* PROFILE INFORMATION */}
      <div className="max-w-[1100px] rounded-[28px] bg-[#171717] border border-white/[0.04] p-6 sm:p-8">

        <div className="border-b border-white/[0.07] pb-5 mb-7">
          <h2 className="text-2xl font-bold text-white">
            Profile Information
          </h2>

          <p className="text-slate-400 text-sm mt-2">
            Your account details and personal information.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Full Name
            </label>

            <div className="bg-[#101522] border border-white/5 rounded-xl px-4 py-4 text-white">
              {user.name || "Not available"}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Email Address
            </label>

            <div className="bg-[#101522] border border-white/5 rounded-xl px-4 py-4 text-white break-all">
              {user.email || "Not available"}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Profile Image URL
            </label>

            <div className="bg-[#101522] border border-white/5 rounded-xl px-4 py-4 text-white break-all">
              {user.image || "No profile image"}
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Account Role
            </label>

            <div className="bg-[#101522] border border-white/5 rounded-xl px-4 py-4 text-pink-400 font-bold uppercase">
              {user.role || "attendee"}
            </div>
          </div>

        </div>
      </div>

      {/* UPCOMING EVENTS */}
      <div className="rounded-[28px] bg-[#171717] border border-white/[0.04] p-6 sm:p-8">

        <div className="border-b border-white/[0.07] pb-5 mb-6">
          <h2 className="text-2xl font-bold text-white">
            Upcoming Events
          </h2>

          <p className="text-slate-400 text-sm mt-2">
            Events you have successfully booked.
          </p>
        </div>

        {upcomingEvents.length === 0 ? (
          <p className="text-slate-400 text-center py-8">
            You don't have any upcoming events.
          </p>
        ) : (
          <div className="space-y-4">
            {upcomingEvents.map((event) => (
              <div
                key={event._id}
                className="flex flex-col sm:flex-row gap-4 items-start sm:items-center border border-white/5 rounded-2xl p-4"
              >
                {event.banner && (
                  <img
                    src={event.banner}
                    alt={event.title || "Event"}
                    className="w-full sm:w-28 h-24 object-cover rounded-xl"
                  />
                )}

                <div>
                  <h3 className="text-white font-bold text-lg">
                    {event.title || "Untitled Event"}
                  </h3>

                  <p className="text-slate-400 text-sm mt-1">
                    {event.location || "Location not available"}
                  </p>

                  <p className="text-indigo-400 text-sm mt-1">
                    {new Date(event.date).toLocaleDateString()}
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

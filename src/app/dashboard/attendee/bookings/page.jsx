
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  FaTicketAlt,
  FaCalendarAlt,
  FaReceipt,
  FaCheckCircle,
} from "react-icons/fa";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

const BookingsPage = () => {
  const { data: session, isPending } = authClient.useSession();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const email = session?.user?.email;

  useEffect(() => {
    if (isPending) return;

    if (!email) {
      setLoading(false);
      setError("Please login to view your bookings.");
      return;
    }

    const fetchBookings = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API}/api/events/booking/${encodeURIComponent(email)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Failed to load your bookings.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid booking response.");
        }

        setBookings(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [email, isPending]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const totalTickets = bookings
    .filter((booking) => booking.paymentStatus === "paid")
    .reduce(
      (total, booking) => total + Number(booking.quantity || 0),
      0
    );

  const paidBookings = bookings.filter(
    (booking) => booking.paymentStatus === "paid"
  );

  if (isPending || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading your bookings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-500">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">
          My Bookings
        </h1>
        <p className="text-gray-500 mt-2">
          View and manage all your event ticket bookings.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

        <div className="bg-white dark:bg-[#171717] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Bookings
              </p>
              <h2 className="text-2xl font-bold mt-2">
                {paidBookings.length}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <FaReceipt size={22} />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#171717] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Tickets
              </p>
              <h2 className="text-2xl font-bold mt-2">
                {totalTickets}
              </h2>
            </div>

            <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center">
              <FaTicketAlt size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Booking List */}
      <div className="bg-white dark:bg-[#171717] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">

        <div className="p-5 border-b border-gray-200 dark:border-white/10">
          <h2 className="text-lg font-bold">
            Recent Bookings
          </h2>
        </div>

        {bookings.length === 0 ? (
          <div className="py-16 px-5 text-center">
            <FaTicketAlt className="text-4xl text-gray-400 mx-auto mb-4" />

            <h3 className="text-lg font-semibold">
              No Bookings Yet
            </h3>

            <p className="text-gray-500 text-sm mt-2">
              Your event bookings will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-white/10">
            {bookings.map((booking, index) => (
              <div
                key={booking._id || booking.stripeSessionId || index}
                className="p-5 hover:bg-gray-50 dark:hover:bg-white/5 transition"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">

                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0">
                      <FaTicketAlt size={21} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="font-semibold text-lg break-words">
                        {booking.eventTitle || "Event Booking"}
                      </h3>

                      <p className="text-gray-500 text-sm mt-1">
                        {booking.quantity || 0} Tickets
                      </p>

                      <div className="flex items-center gap-2 text-gray-500 text-sm mt-2">
                        <FaCalendarAlt size={12} />
                        {formatDate(booking.bookingDate)}
                      </div>

                      <p className="text-gray-500 text-xs mt-2 break-all">
                        Transaction ID: {booking.transactionId || "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:flex-col md:items-end gap-3">
                    <p className="text-lg font-bold">
                      ${Number(booking.amount || 0).toFixed(2)}
                    </p>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                        booking.paymentStatus === "paid"
                          ? "bg-green-500/10 text-green-500"
                          : booking.paymentStatus === "pending"
                          ? "bg-yellow-500/10 text-yellow-500"
                          : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      {booking.paymentStatus || "Unknown"}
                    </span>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingsPage;

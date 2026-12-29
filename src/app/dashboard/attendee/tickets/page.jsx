
"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import {
  FaTicketAlt,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaUser,
  FaReceipt,
  FaCheckCircle,
} from "react-icons/fa";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

export default function TicketsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [tickets, setTickets] = useState([]);
  const [events, setEvents] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = session?.user;

  useEffect(() => {
    if (isPending) return;

    if (!user?.email) {
      setLoading(false);
      setError("Please login to view your tickets.");
      return;
    }

    const fetchTickets = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API}/api/events/booking/${encodeURIComponent(user.email)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Failed to load tickets.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid ticket response.");
        }

        const paidTickets = data.filter(
          (booking) => booking.paymentStatus === "paid"
        );

        setTickets(paidTickets);

        const eventIds = [
          ...new Set(
            paidTickets
              .map((booking) => booking.eventId || booking.evetId)
              .filter(Boolean)
          ),
        ];

        const eventResults = await Promise.all(
          eventIds.map(async (id) => {
            try {
              const eventResponse = await fetch(
                `${API}/api/single-events/${id}`,
                { cache: "no-store" }
              );

              if (!eventResponse.ok) return null;

              const eventData = await eventResponse.json();
              return [id, eventData?.event || eventData];
            } catch {
              return null;
            }
          })
        );

        const eventMap = {};

        eventResults.forEach((result) => {
          if (result) {
            eventMap[result[0]] = result[1];
          }
        });

        setEvents(eventMap);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, [user?.email, isPending]);

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (isPending || loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Loading your tickets...</p>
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
          My Tickets
        </h1>
        <p className="text-gray-500 mt-2">
          View all your purchased event tickets.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="bg-white dark:bg-[#171717] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
          <p className="text-sm text-gray-500">Total Bookings</p>
          <h2 className="text-2xl font-bold mt-2">
            {tickets.length}
          </h2>
        </div>

        <div className="bg-white dark:bg-[#171717] border border-gray-200 dark:border-white/10 rounded-2xl p-5">
          <p className="text-sm text-gray-500">Total Tickets</p>
          <h2 className="text-2xl font-bold mt-2">
            {tickets.reduce(
              (total, ticket) => total + Number(ticket.quantity || 0),
              0
            )}
          </h2>
        </div>
      </div>

      {/* Ticket Cards */}
      {tickets.length === 0 ? (
        <div className="bg-white dark:bg-[#171717] border border-gray-200 dark:border-white/10 rounded-2xl py-16 px-5 text-center">
          <FaTicketAlt className="text-5xl text-gray-400 mx-auto mb-4" />

          <h3 className="text-lg font-semibold">
            No Tickets Yet
          </h3>

          <p className="text-gray-500 text-sm mt-2">
            Your purchased event tickets will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {tickets.map((ticket, index) => {
            const eventId = ticket.eventId || ticket.evetId;
            const event = events[eventId];

            return (
              <div
                key={ticket._id || index}
                className="bg-white dark:bg-[#171717] border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm"
              >
                {/* Event Banner */}
                {event?.banner ? (
                  <img
                    src={event.banner}
                    alt={ticket.eventTitle || "Event"}
                    className="w-full h-44 object-cover"
                  />
                ) : (
                  <div className="w-full h-44 bg-gradient-to-r from-purple-600 to-pink-500 flex items-center justify-center">
                    <FaTicketAlt className="text-5xl text-white/80" />
                  </div>
                )}

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold">
                        {ticket.eventTitle || event?.title || "Event"}
                      </h2>

                      <p className="text-sm text-gray-500 mt-2">
                        Booking Date: {formatDate(ticket.bookingDate)}
                      </p>
                    </div>

                    <span className="shrink-0 flex items-center gap-1 rounded-full bg-green-500/10 text-green-500 px-3 py-1 text-xs font-semibold">
                      <FaCheckCircle />
                      Paid
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">
                    <div className="flex items-center gap-3 text-sm">
                      <FaCalendarAlt className="text-purple-500 shrink-0" />
                      <span>{formatDate(event?.date)}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm">
                      <FaMapMarkerAlt className="text-purple-500 shrink-0" />
                      <span>{event?.location || "N/A"}</span>
                    </div>

                    <div className="flex items-center gap-3 text-sm">
                      <FaUser className="text-purple-500 shrink-0" />
                      <span className="break-all">
                        {user?.name || ticket.attendeeEmail}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-sm">
                      <FaTicketAlt className="text-purple-500 shrink-0" />
                      <span>{ticket.quantity || 0} Tickets</span>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-gray-300 dark:border-white/20 mt-5 pt-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xs text-gray-500">
                          Transaction ID
                        </p>
                        <p className="text-xs font-medium mt-1 break-all">
                          {ticket.transactionId || "N/A"}
                        </p>
                      </div>

                      <div className="text-right shrink-0 ml-3">
                        <p className="text-xs text-gray-500">
                          Total Paid
                        </p>
                        <p className="text-lg font-bold text-green-500">
                          ${Number(ticket.amount || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-green-500">
                    <FaReceipt />
                    Booking Confirmed
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

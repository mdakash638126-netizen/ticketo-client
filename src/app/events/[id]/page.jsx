
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function EventDetailsPage() {
  const params = useParams();
  const id = params.id;

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const [event, setEvent] = useState(null);
  const [organization, setOrganization] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [bookingMessage, setBookingMessage] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Normalize user role
  const userRole = String(session?.user?.role || "")
    .trim()
    .toLowerCase();

  const isLoggedIn = Boolean(session?.user);
  const isAttendee = userRole === "attendee";
  const isOrganizer = userRole === "organizer";
  const isAdmin = userRole === "admin";

  // Fetch event and organization
  useEffect(() => {
    if (!id) return;

    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API}/api/single-events/${id}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Event not found");
        }

        const eventData = data.event || data;

        setEvent(eventData);

        console.log("Event Status:", eventData.status);
        console.log("Event Data:", eventData);

        if (eventData.organizerEmail) {
          const orgResponse = await fetch(
            `${API}/api/organization/${encodeURIComponent(
              eventData.organizerEmail
            )}`
          );

          if (orgResponse.ok) {
            const orgData = await orgResponse.json();
            setOrganization(orgData.organization || orgData);
          }
        }
      } catch (err) {
        setError(err.message || "Failed to load event");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id, API]);

  // Ticket calculations
  const ticketPrice = Number(event?.ticketPrice || 0);

  const availableSeats = Number(
    event?.availableSeats ?? event?.seats ?? 0
  );

  const totalAmount = ticketPrice * Number(quantity);

  // Approval is not required for the current booking flow.
  const isApproved = true;

  const isSoldOut = availableSeats <= 0;

  // Booking handler
  const handleBooking = () => {
    setBookingMessage("");

    if (!isLoggedIn) {
      setBookingMessage("Please login before booking tickets.");
      return;
    }

    if (!isAttendee) {
      setBookingMessage("Only attendees can book tickets.");
      return;
    }

    if (isSoldOut) {
      setBookingMessage("Sorry, all tickets are sold out.");
      return;
    }

    const selectedQuantity = Number(quantity);

    if (
      !Number.isInteger(selectedQuantity) ||
      selectedQuantity < 1 ||
      selectedQuantity > 10
    ) {
      setBookingMessage("You can book between 1 and 10 tickets.");
      return;
    }

    if (selectedQuantity > availableSeats) {
      setBookingMessage("Not enough tickets available.");
      return;
    }

    if (!Number.isFinite(ticketPrice) || ticketPrice <= 0) {
      setBookingMessage("Invalid ticket price.");
      return;
    }

    window.location.href =
      `/booking/${event._id}?quantity=${selectedQuantity}`;
  };

  // Loading
  if (loading || sessionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080914] text-white">
        <p className="text-lg">Loading event details...</p>
      </div>
    );
  }

  // Error
  if (error || !event) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#080914] text-white px-5">
        <h2 className="text-3xl font-bold mb-3">
          Event Not Available
        </h2>

        <p className="text-gray-400 mb-6">
          {error || "This event is not available."}
        </p>

        <Link
          href="/events"
          className="bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-3 rounded-xl font-semibold"
        >
          Browse Events
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080914] text-white px-4 py-10">
      <div className="max-w-7xl mx-auto">

        <Link
          href="/events"
          className="inline-block text-gray-400 hover:text-pink-400 mb-8"
        >
          ← Back to Events
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Event Details */}
          <div className="lg:col-span-2">

            <div className="bg-[#171717] rounded-2xl overflow-hidden border border-white/10">

              {event.banner && (
                <img
                  src={event.banner}
                  alt={event.title}
                  className="w-full h-[280px] md:h-[420px] object-cover"
                />
              )}

              <div className="p-6 md:p-8">

                <div className="flex flex-wrap gap-3 mb-5">

                  <span className="bg-purple-500/20 text-purple-300 px-4 py-1.5 rounded-full text-sm">
                    {event.category || "Event"}
                  </span>

                  <span className="px-4 py-1.5 rounded-full text-sm bg-green-500/20 text-green-400">
                    Available for Booking
                  </span>

                </div>

                <h1 className="text-3xl md:text-4xl font-bold mb-6">
                  {event.title}
                </h1>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

                  <div>
                    <p className="text-gray-500 text-sm mb-1">
                      Date
                    </p>
                    <p className="font-medium">
                      {event.date
                        ? new Date(event.date).toLocaleDateString()
                        : "Date not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-sm mb-1">
                      Location
                    </p>
                    <p className="font-medium">
                      {event.location || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-sm mb-1">
                      Ticket Price
                    </p>
                    <p className="font-medium">
                      ${ticketPrice.toFixed(2)}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500 text-sm mb-1">
                      Available Tickets
                    </p>
                    <p className="font-medium">
                      {availableSeats}
                    </p>
                  </div>

                </div>

                <div className="border-t border-white/10 pt-7">

                  <h2 className="text-xl font-bold mb-4">
                    About This Event
                  </h2>

                  <p className="text-gray-300 leading-8 whitespace-pre-line">
                    {event.description || "No description available."}
                  </p>

                </div>

              </div>
            </div>

            {/* Organizer Information */}
            {organization && (
              <div className="mt-8 bg-[#171717] border border-white/10 rounded-2xl p-6">

                <h2 className="text-xl font-bold mb-4">
                  Organized By
                </h2>

                <h3 className="text-lg font-semibold">
                  {organization.organizationName ||
                    organization.name ||
                    "Event Organizer"}
                </h3>

                <p className="text-gray-400 mt-2">
                  {organization.email || event.organizerEmail}
                </p>

              </div>
            )}

          </div>

          {/* Booking Details */}
          <div>
            <div className="bg-[#171717] border border-white/10 rounded-2xl p-6 sticky top-8">

              <h2 className="text-2xl font-bold mb-6">
                Booking Details
              </h2>

              <div className="flex justify-between mb-4">
                <span className="text-gray-400">
                  Ticket Price
                </span>

                <span className="font-semibold">
                  ${ticketPrice.toFixed(2)}
                </span>
              </div>

              <div className="flex justify-between mb-4">
                <span className="text-gray-400">
                  Available Tickets
                </span>

                <span className="font-semibold">
                  {availableSeats}
                </span>
              </div>

              <div className="border-t border-white/10 my-5" />

              {/* Guest */}
              {!isLoggedIn ? (

                <div className="text-center">
                  <p className="text-gray-400 mb-5">
                    Please login as an attendee to book tickets.
                  </p>

                  <Link
                    href="/login"
                    className="block w-full text-center bg-gradient-to-r from-pink-500 to-purple-600 py-3 rounded-xl font-semibold"
                  >
                    Login to Book
                  </Link>
                </div>

              ) : isOrganizer ? (

                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-5 text-center">
                  <h3 className="text-blue-400 font-bold mb-2">
                    Organizer Account
                  </h3>

                  <p className="text-gray-400 text-sm">
                    Organizers cannot purchase tickets. You can manage your events from your dashboard.
                  </p>
                </div>

              ) : isAdmin ? (

                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-5 text-center">
                  <h3 className="text-purple-400 font-bold mb-2">
                    Admin Account
                  </h3>

                  <p className="text-gray-400 text-sm">
                    Admin accounts cannot purchase tickets.
                  </p>
                </div>

              ) : !isAttendee ? (

                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-5 text-center">
                  <p className="text-yellow-400 font-semibold">
                    Your account does not have permission to book tickets.
                  </p>
                </div>

              ) : (

                <>
                  {/* Attendee Booking Section */}

                  {isSoldOut && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-5 text-center">
                      <p className="text-red-400 font-semibold">
                        Sold Out
                      </p>
                    </div>
                  )}

                  {ticketPrice <= 0 && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-5 text-center">
                      <p className="text-yellow-400 font-semibold">
                        Invalid ticket price.
                      </p>
                    </div>
                  )}

                  {/* Quantity Selector */}
                  <label className="block text-gray-300 mb-3 font-medium">
                    Select Ticket Quantity
                  </label>

                  <select
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(Number(e.target.value))
                    }
                    disabled={isSoldOut || ticketPrice <= 0}
                    className="w-full bg-[#080914] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-pink-500 mb-6 disabled:opacity-50"
                  >
                    {Array.from(
                      {
                        length: Math.max(
                          1,
                          Math.min(10, availableSeats)
                        ),
                      },
                      (_, i) => i + 1
                    ).map((number) => (
                      <option key={number} value={number}>
                        {number} Ticket{number > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>

                  {/* Price Summary */}
                  <div className="space-y-3 mb-6">

                    <div className="flex justify-between text-gray-400">
                      <span>Price per ticket</span>
                      <span>${ticketPrice.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between text-gray-400">
                      <span>Quantity</span>
                      <span>{quantity}</span>
                    </div>

                    <div className="border-t border-white/10 pt-4 flex justify-between text-lg font-bold">
                      <span>Total Amount</span>

                      <span className="text-pink-400">
                        ${totalAmount.toFixed(2)}
                      </span>
                    </div>

                  </div>

                  {/* Booking Button */}
                  <button
                    type="button"
                    onClick={handleBooking}
                    disabled={isSoldOut || ticketPrice <= 0}
                    className="w-full bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 py-3.5 rounded-xl font-bold transition disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Book Ticket
                  </button>

                  {bookingMessage && (
                    <p className="text-sm text-center text-red-400 mt-4">
                      {bookingMessage}
                    </p>
                  )}

                  <p className="text-xs text-gray-500 text-center mt-4">
                    Review your booking details on the next page.
                  </p>
                </>
              )}

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

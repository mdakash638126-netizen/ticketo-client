
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();

  const eventId = params.eventId;

  const API =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [event, setEvent] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);

  const attendee = session?.user;
  const userRole = String(attendee?.role || "").trim().toLowerCase();

  useEffect(() => {
    const requestedQuantity = Number(searchParams.get("quantity"));

    if (
      Number.isInteger(requestedQuantity) &&
      requestedQuantity >= 1 &&
      requestedQuantity <= 10
    ) {
      setQuantity(requestedQuantity);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!eventId) return;

    const fetchBookingData = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API}/api/single-events/${eventId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Event not found");
        }

        const eventData = data.event || data;
        setEvent(eventData);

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
        setError(
          err.message || "Failed to load booking information."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBookingData();
  }, [eventId, API]);

  const ticketPrice = Number(event?.ticketPrice || 0);

  const availableSeats = Number(
    event?.availableSeats ?? event?.seats ?? 0
  );

  const totalAmount = ticketPrice * quantity;
  const isSoldOut = availableSeats <= 0;

  const handleQuantityChange = (value) => {
    const nextQuantity = Number(value);

    if (
      Number.isInteger(nextQuantity) &&
      nextQuantity >= 1 &&
      nextQuantity <= Math.min(10, availableSeats)
    ) {
      setQuantity(nextQuantity);
    }
  };

  const handlePayment = async () => {
    if (!attendee?.email) {
      alert("Please login to continue.");
      router.push("/login");
      return;
    }

    if (userRole !== "attendee") {
      alert("Only attendee accounts can book tickets.");
      return;
    }

    if (isSoldOut || quantity > availableSeats) {
      alert("Not enough tickets available.");
      return;
    }

    if (ticketPrice <= 0 || !Number.isFinite(ticketPrice)) {
      alert("Invalid ticket price.");
      return;
    }

    try {
      setPaymentLoading(true);

      const response = await fetch(
        `${API}/api/stripe/create-event-checkout`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            eventId: String(eventId),
            quantity,
            attendeeEmail: attendee.email,
            attendeeName: attendee.name || "",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to create payment session."
        );
      }

      if (!data.url) {
        throw new Error("Stripe checkout URL was not returned.");
      }

      window.location.href = data.url;
    } catch (err) {
      alert(err.message || "Payment failed. Please try again.");
      setPaymentLoading(false);
    }
  };

  const eventDate = event?.date
    ? new Date(event.date).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "Not specified";

  if (sessionLoading || loading) {
    return (
      <main className="min-h-screen bg-[#080914] text-white flex items-center justify-center">
        <p className="text-gray-300">
          Loading booking information...
        </p>
      </main>
    );
  }

  if (!attendee) {
    return (
      <main className="min-h-screen bg-[#080914] text-white flex flex-col items-center justify-center px-5">
        <h1 className="text-2xl font-bold mb-3">
          Login Required
        </h1>

        <p className="text-gray-400 mb-6">
          Please login to continue your booking.
        </p>

        <Link
          href="/login"
          className="bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-3 rounded-xl font-semibold"
        >
          Login
        </Link>
      </main>
    );
  }

  if (userRole !== "attendee") {
    return (
      <main className="min-h-screen bg-[#080914] text-white flex flex-col items-center justify-center px-5">
        <h1 className="text-2xl font-bold mb-3">
          Access Restricted
        </h1>

        <p className="text-gray-400 mb-6 text-center">
          Only attendee accounts can access the booking page.
        </p>

        <Link
          href="/events"
          className="bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-3 rounded-xl"
        >
          Browse Events
        </Link>
      </main>
    );
  }

  if (error || !event) {
    return (
      <main className="min-h-screen bg-[#080914] text-white flex flex-col items-center justify-center px-5">
        <h1 className="text-2xl font-bold mb-3">
          Event Not Available
        </h1>

        <p className="text-gray-400 mb-6">
          {error || "This event could not be found."}
        </p>

        <Link href="/events" className="text-pink-400">
          Browse Events
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080914] text-white px-4 py-10">
      <div className="max-w-6xl mx-auto">

        <Link
          href={`/events/${eventId}`}
          className="inline-block text-gray-400 hover:text-pink-400 mb-8"
        >
          ← Back to Event
        </Link>

        <div className="mb-8">
          <p className="text-pink-400 font-semibold mb-2">
            TICKETO BOOKING
          </p>

          <h1 className="text-3xl md:text-4xl font-bold">
            Complete Your Booking
          </h1>

          <p className="text-gray-400 mt-2">
            Review your event and attendee information before continuing.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <section className="lg:col-span-2 space-y-6">

            <div className="bg-[#171717] border border-white/10 rounded-2xl overflow-hidden">

              {event.banner && (
                <img
                  src={event.banner}
                  alt={event.title || "Event banner"}
                  className="w-full h-64 md:h-80 object-cover"
                />
              )}

              <div className="p-6">

                <div className="flex flex-wrap gap-3 mb-4">

                  <span className="bg-purple-500/20 text-purple-300 px-3 py-1 rounded-full text-sm">
                    {event.category || "Event"}
                  </span>

                  <span className="bg-green-500/20 text-green-400 px-3 py-1 rounded-full text-sm">
                    Available for Booking
                  </span>

                </div>

                <h2 className="text-2xl md:text-3xl font-bold mb-6">
                  {event.title}
                </h2>

                <div className="grid sm:grid-cols-2 gap-6">

                  <div>
                    <p className="text-gray-500 text-sm mb-1">
                      Event Date
                    </p>
                    <p className="font-medium">{eventDate}</p>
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
                    <p className="font-medium">{availableSeats}</p>
                  </div>

                </div>

                <div className="border-t border-white/10 mt-6 pt-6">
                  <h3 className="font-bold text-lg mb-3">
                    Event Description
                  </h3>

                  <p className="text-gray-300 leading-7 whitespace-pre-line">
                    {event.description || "No description available."}
                  </p>
                </div>

              </div>
            </div>

            <div className="bg-[#171717] border border-white/10 rounded-2xl p-6">

              <h2 className="text-xl font-bold mb-4">
                Organizer Information
              </h2>

              <p className="text-white font-semibold">
                {organization?.organizationName ||
                  organization?.name ||
                  "Event Organizer"}
              </p>

              <p className="text-gray-400 text-sm mt-2">
                {organization?.email ||
                  event.organizerEmail ||
                  "Not available"}
              </p>

            </div>

            <div className="bg-[#171717] border border-white/10 rounded-2xl p-6">

              <h2 className="text-xl font-bold mb-5">
                Attendee Information
              </h2>

              <div className="grid sm:grid-cols-2 gap-5">

                <div>
                  <p className="text-gray-500 text-sm mb-2">
                    Full Name
                  </p>

                  <div className="bg-[#080914] border border-white/10 rounded-xl px-4 py-3">
                    {attendee.name || "Not available"}
                  </div>
                </div>

                <div>
                  <p className="text-gray-500 text-sm mb-2">
                    Email Address
                  </p>

                  <div className="bg-[#080914] border border-white/10 rounded-xl px-4 py-3 break-all">
                    {attendee.email}
                  </div>
                </div>

                <div>
                  <p className="text-gray-500 text-sm mb-2">
                    Account Role
                  </p>

                  <div className="bg-[#080914] border border-white/10 rounded-xl px-4 py-3 capitalize">
                    {userRole}
                  </div>
                </div>

              </div>

            </div>

          </section>

          <aside>
            <div className="bg-[#171717] border border-white/10 rounded-2xl p-6 lg:sticky lg:top-8">

              <h2 className="text-2xl font-bold mb-6">
                Booking Summary
              </h2>

              <div className="space-y-4">

                <div className="flex justify-between gap-4">
                  <span className="text-gray-400">
                    Ticket Price
                  </span>

                  <span>${ticketPrice.toFixed(2)}</span>
                </div>

                <div>
                  <label className="block text-gray-400 mb-2">
                    Ticket Quantity
                  </label>

                  <select
                    value={quantity}
                    onChange={(e) =>
                      handleQuantityChange(e.target.value)
                    }
                    disabled={isSoldOut}
                    className="w-full bg-[#080914] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-pink-500"
                  >
                    {Array.from(
                      {
                        length: Math.max(
                          1,
                          Math.min(10, availableSeats)
                        ),
                      },
                      (_, index) => index + 1
                    ).map((number) => (
                      <option key={number} value={number}>
                        {number} Ticket{number > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-400">Quantity</span>
                  <span>{quantity}</span>
                </div>

                <div className="border-t border-white/10 pt-5 flex justify-between">
                  <span className="text-gray-300">Subtotal</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>

                <div className="border-t border-white/10 pt-5 flex justify-between items-center">
                  <span className="font-bold text-lg">
                    Total Amount
                  </span>

                  <span className="text-2xl font-bold text-pink-400">
                    ${totalAmount.toFixed(2)}
                  </span>
                </div>

              </div>

              {isSoldOut ? (
                <p className="mt-6 text-center text-red-400 text-sm">
                  This event is sold out.
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handlePayment}
                  disabled={paymentLoading || ticketPrice <= 0}
                  className="w-full mt-6 bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed py-4 rounded-xl font-bold transition"
                >
                  {paymentLoading
                    ? "Redirecting to Payment..."
                    : "Proceed to Payment"}
                </button>
              )}

              <p className="text-gray-500 text-xs text-center mt-4">
                Secure payment powered by Stripe.
              </p>

              <button
                type="button"
                onClick={() => router.push(`/events/${eventId}`)}
                className="w-full mt-4 border border-white/20 hover:bg-white/10 py-3 rounded-xl font-semibold transition"
              >
                Back to Event
              </button>

            </div>
          </aside>

        </div>
      </div>
    </main>
  );
}

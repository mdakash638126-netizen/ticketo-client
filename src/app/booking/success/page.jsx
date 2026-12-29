
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000")
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

function Loading() {
  return (
    <main className="min-h-screen bg-[#080914] text-white flex items-center justify-center px-5">
      <div className="text-center">
        <div className="w-14 h-14 border-4 border-pink-500/30 border-t-pink-500 rounded-full animate-spin mx-auto mb-6" />
        <h1 className="text-2xl font-bold mb-3">
          Verifying Your Payment
        </h1>
        <p className="text-gray-400">
          Please wait while we verify your payment.
        </p>
      </div>
    </main>
  );
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [booking, setBooking] = useState(null);
  const [paymentReceived, setPaymentReceived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionId) {
      setError("Payment session ID not found.");
      setLoading(false);
      return;
    }

    let active = true;

    const verifyPayment = async () => {
      try {
        for (let attempt = 0; attempt < 30; attempt++) {
          if (!active) return;

          const response = await fetch(
            `${API}/api/stripe/verify-event-payment/${encodeURIComponent(sessionId)}`,
            { cache: "no-store" }
          );

          const data = await response.json();

          if (response.ok && data.success && data.booking) {
            if (!active) return;

            setBooking(data.booking);
            setPaymentReceived(true);
            setLoading(false);
            return;
          }

          if (data.pending) {
            if (!active) return;

            // Payment is paid, but webhook booking is still processing.
            setPaymentReceived(true);
            await new Promise((resolve) => setTimeout(resolve, 2000));
            continue;
          }

          throw new Error(data.message || "Payment verification failed.");
        }

        if (active) {
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to verify payment.");
          setLoading(false);
        }
      }
    };

    verifyPayment();

    return () => {
      active = false;
    };
  }, [sessionId]);

  if (loading) return <Loading />;

  if (error) {
    return (
      <main className="min-h-screen bg-[#080914] text-white flex items-center justify-center px-5">
        <div className="max-w-lg w-full bg-[#171717] border border-white/10 rounded-2xl p-8 text-center">
          <div className="text-yellow-400 text-5xl mb-5">!</div>
          <h1 className="text-2xl font-bold mb-4">
            Payment Verification
          </h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link
            href="/dashboard/attendee"
            className="inline-block bg-gradient-to-r from-pink-500 to-purple-600 px-6 py-3 rounded-xl font-semibold"
          >
            Go to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#080914] text-white flex items-center justify-center px-5 py-12">
      <div className="max-w-xl w-full bg-[#171717] border border-white/10 rounded-3xl p-6 sm:p-9 text-center shadow-2xl">

        <div className="w-24 h-24 rounded-full bg-green-500/15 border border-green-500/30 text-green-400 flex items-center justify-center text-5xl mx-auto mb-6">
          ✓
        </div>

        <p className="text-green-400 font-bold tracking-widest text-sm mb-3">
          PAYMENT SUCCESSFUL
        </p>

        <h1 className="text-3xl sm:text-4xl font-extrabold mb-4">
          Thank You!
        </h1>

        <p className="text-gray-400 mb-8 leading-relaxed">
          Your payment has been received successfully.
          Thank you for booking with Ticketo!
        </p>

        {booking ? (
          <div className="bg-[#080914] border border-white/10 rounded-2xl p-5 text-left space-y-5">

            <h2 className="text-lg font-bold border-b border-white/10 pb-4">
              Booking Summary
            </h2>

            <div>
              <p className="text-gray-500 text-sm">Event Name</p>
              <p className="font-semibold mt-1">
                {booking.eventTitle}
              </p>
            </div>

            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Attendee</span>
              <span className="break-all text-right">
                {booking.attendeeEmail}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Ticket Quantity</span>
              <span className="font-semibold">
                {booking.quantity} Tickets
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Total Paid</span>
              <span className="text-green-400 font-bold">
                ${Number(booking.amount).toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Payment Status</span>
              <span className="text-green-400 font-semibold capitalize">
                {booking.paymentStatus}
              </span>
            </div>

            <div className="border-t border-white/10 pt-4">
              <p className="text-gray-500 text-xs mb-2">
                Transaction ID
              </p>
              <p className="text-sm break-all">
                {booking.transactionId || "Not available"}
              </p>
            </div>
          </div>
        ) : paymentReceived ? (
          <div className="bg-[#080914] border border-green-500/20 rounded-2xl p-5">
            <p className="text-green-400 font-semibold mb-2">
              Payment Received Successfully
            </p>
            <p className="text-gray-400 text-sm">
              Your booking details are being processed.
              You can check your bookings in your attendee dashboard.
            </p>
          </div>
        ) : null}

        <Link
          href="/dashboard/attendee"
          className="block w-full mt-7 bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 py-4 rounded-xl font-bold transition"
        >
          Go to My Dashboard
        </Link>

        <Link
          href="/events"
          className="block w-full mt-3 border border-white/10 hover:bg-white/5 py-4 rounded-xl font-semibold transition"
        >
          Explore More Events
        </Link>

        <p className="text-gray-600 text-xs mt-7">
          Thank you for choosing Ticketo.
        </p>
      </div>
    </main>
  );
}

export default function BookingSuccessPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SuccessContent />
    </Suspense>
  );
}

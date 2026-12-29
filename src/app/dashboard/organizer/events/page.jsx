
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const CATEGORIES = [
  "Music", "Tech", "Sports", "Arts", "Business", "Food", "Other",
];

const LOCATIONS = [
  "New York", "San Francisco", "London", "Dhaka",
  "Tokyo", "Berlin", "Online",
];

const INITIAL_FORM_DATA = {
  title: "",
  banner: "",
  category: "",
  location: "",
  date: "",
  ticketPrice: "",
  availableSeats: "",
  description: "",
};

export default function EventsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [events, setEvents] = useState([]);
  const [isPremium, setIsPremium] = useState(false);
  const [premiumLoading, setPremiumLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState("");
  const [editingEventId, setEditingEventId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  const organizerEmail = session?.user?.email;

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const eventLimit = 3;
  const eventCount = events.length;
  const limitReached = !isPremium && eventCount >= eventLimit;

  // Load organizer events
  const loadEvents = useCallback(async () => {
    if (!organizerEmail) {
      setFetching(false);
      return;
    }

    try {
      setFetching(true);

      const response = await fetch(
        `${API_URL}/api/events/${encodeURIComponent(organizerEmail)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load events.");
      }

      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setFetching(false);
    }
  }, [organizerEmail, API_URL]);

  // Load Premium Status
  const loadPremiumStatus = useCallback(async () => {
    if (!organizerEmail) {
      setPremiumLoading(false);
      return;
    }

    try {
      setPremiumLoading(true);

      const response = await fetch(
        `${API_URL}/api/users/premium/${encodeURIComponent(organizerEmail)}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load Premium status.");
      }

      setIsPremium(data.isPremium === true);
    } catch (error) {
      console.error("PREMIUM STATUS ERROR:", error);
    } finally {
      setPremiumLoading(false);
    }
  }, [organizerEmail, API_URL]);

  useEffect(() => {
    if (!isPending && organizerEmail) {
      loadEvents();
      loadPremiumStatus();
    } else if (!isPending) {
      setFetching(false);
      setPremiumLoading(false);
    }
  }, [
    isPending,
    organizerEmail,
    loadEvents,
    loadPremiumStatus,
  ]);

  // Form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData(INITIAL_FORM_DATA);
    setEditingEventId(null);
    setShowForm(false);
  };

  // Create or Update Event
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!organizerEmail) {
      setMessage("Please login first.");
      return;
    }

    if (!editingEventId && limitReached) {
      setMessage("Your free event limit is over. Upgrade to Premium.");
      return;
    }

    try {
      setLoading(true);

      const eventData = {
        ...formData,
        ticketPrice: Number(formData.ticketPrice),
        availableSeats: Number(formData.availableSeats),
        organizerEmail,
        organizationEmail: organizerEmail,
      };

      const isEditing = Boolean(editingEventId);

      const url = isEditing
        ? `${API_URL}/api/events/${editingEventId}`
        : `${API_URL}/api/events`;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventData),
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.premiumRequired) {
          setMessage("Your free event limit is over. Upgrade to Premium.");
          await loadEvents();
          return;
        }

        throw new Error(
          result.message ||
            (isEditing
              ? "Event update failed."
              : "Event creation failed.")
        );
      }

      setMessage(
        isEditing
          ? "Event updated successfully!"
          : "Event created successfully! Waiting for approval."
      );

      resetForm();
      await loadEvents();
      await loadPremiumStatus();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Edit Event
  const handleEdit = (event) => {
    setFormData({
      title: event.title || "",
      banner: event.banner || "",
      category: event.category || "",
      location: event.location || "",
      date: event.date || "",
      ticketPrice: event.ticketPrice ?? "",
      availableSeats: event.availableSeats ?? "",
      description: event.description || "",
    });

    setEditingEventId(event._id);
    setShowForm(true);
    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete Event
  const handleDelete = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(eventId);
      setMessage("");

      const response = await fetch(
        `${API_URL}/api/events/${eventId}?organizerEmail=${encodeURIComponent(
          organizerEmail
        )}`,
        {
          method: "DELETE",
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Event deletion failed.");
      }

      setMessage("Event deleted successfully!");

      setEvents((prev) =>
        prev.filter((event) => event._id !== eventId)
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Status styles
  const getStatusStyle = (status) => {
    switch ((status || "pending").toLowerCase()) {
      case "approved":
        return "border border-green-500/30 bg-green-500/10 text-green-400";
      case "rejected":
        return "border border-red-500/30 bg-red-500/10 text-red-400";
      default:
        return "border border-yellow-500/30 bg-yellow-500/10 text-yellow-400";
    }
  };

  if (isPending) {
    return <div className="p-8 text-white">Loading...</div>;
  }

  if (!organizerEmail) {
    return <div className="p-8 text-white">Please login first.</div>;
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-slate-900/50 px-3 py-3 text-sm text-white outline-none focus:border-pink-500";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  return (
    <div className="min-h-screen p-6 text-white">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">My Events</h1>
          <p className="mt-1 text-sm text-slate-400">
            Create and manage your events.
          </p>
        </div>

        <button
          onClick={() => {
            if (showForm) {
              resetForm();
            } else if (limitReached) {
              setMessage("Your free event limit is over. Upgrade to Premium.");
            } else {
              setFormData(INITIAL_FORM_DATA);
              setEditingEventId(null);
              setShowForm(true);
              setMessage("");
            }
          }}
          disabled={!premiumLoading && limitReached}
          className="rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 py-3 font-bold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {showForm ? "Close Form" : "+ Add New Event"}
        </button>
      </div>

      {/* Premium and Free Plan Status */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-slate-900/60 p-5">
        {premiumLoading ? (
          <p className="text-sm text-slate-400">
            Loading your plan...
          </p>
        ) : isPremium ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="rounded-full bg-gradient-to-r from-pink-500 to-indigo-600 px-3 py-1 text-xs font-bold">
                PREMIUM
              </span>
              <h2 className="mt-3 text-xl font-bold">
                You have Unlimited Events!
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Your Premium plan is active.
              </p>
            </div>
            <p className="font-semibold text-green-400">
              Unlimited Event Creation
            </p>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300">
                FREE PLAN
              </span>
              <h2 className="mt-3 text-xl font-bold">
                {eventCount} / 3 Events Created
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Create up to 3 events for free.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2">
              <div className="h-2 w-48 overflow-hidden rounded-full bg-slate-700">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-pink-500 to-indigo-500"
                  style={{
                    width: `${Math.min((eventCount / 3) * 100, 100)}%`,
                  }}
                />
              </div>
              <span className="text-xs text-slate-400">
                {Math.max(3 - eventCount, 0)} free event(s) remaining
              </span>

              <Link
                href="/dashboard/organizer/premium"
                className="rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
              >
                Upgrade to Premium — $49
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Limit Warning */}
      {!premiumLoading && limitReached && (
        <div className="mt-5 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-4">
          <h3 className="font-bold text-yellow-400">
            Free Event Limit Reached
          </h3>
          <p className="mt-1 text-sm text-slate-300">
            You have already created 3 events. Upgrade to Premium to create
            unlimited events.
          </p>
          <Link
            href="/dashboard/organizer/premium"
            className="mt-3 inline-block rounded-lg bg-yellow-500 px-4 py-2 text-sm font-bold text-black"
          >
            Upgrade Now
          </Link>
        </div>
      )}

      {/* Message */}
      {message && (
        <div className="mt-5 rounded-xl border border-white/10 bg-slate-900 p-4 text-sm">
          {message}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="mt-6 max-w-3xl rounded-2xl border border-white/5 bg-slate-900/40 shadow-2xl backdrop-blur-xl">
          <div className="border-b border-white/5 p-6">
            <h3 className="text-xl font-bold">
              {editingEventId ? "Edit Event" : "Host a New Event"}
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              {editingEventId
                ? "Update your event information."
                : "Fill out the detailed event information."}
            </p>
          </div>

          <div className="p-6">
            <form onSubmit={handleSubmit} className="w-full space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Event Title</label>
                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g. Rock Fest 2026"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Banner Image URL</label>
                  <input
                    name="banner"
                    type="url"
                    value={formData.banner}
                    onChange={handleChange}
                    placeholder="https://images.unsplash.com/..."
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Category</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Location</label>
                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  >
                    <option value="">Select Location</option>
                    {LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className={labelClass}>Date</label>
                  <input
                    name="date"
                    type="date"
                    min={
                      editingEventId
                        ? undefined
                        : new Date().toISOString().split("T")[0]
                    }
                    value={formData.date}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Ticket Price ($)</label>
                  <input
                    name="ticketPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.ticketPrice}
                    onChange={handleChange}
                    placeholder="0.00"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Available Capacity</label>
                  <input
                    name="availableSeats"
                    type="number"
                    min="1"
                    step="1"
                    value={formData.availableSeats}
                    onChange={handleChange}
                    placeholder="100"
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Detailed Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Outline the detailed schedule, speaker list, and amenities..."
                  className={`${inputClass} min-h-[120px]`}
                  required
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="h-11 rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 font-bold text-white disabled:opacity-50"
                >
                  {loading
                    ? "Please wait..."
                    : editingEventId
                    ? "Update Event"
                    : "Host Event Now"}
                </button>

                {editingEventId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="h-11 rounded-xl border border-white/10 px-6 font-semibold text-slate-300 hover:bg-white/5"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event List */}
      <div className="mt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Your Events</h2>

          <button
            onClick={() => {
              loadEvents();
              loadPremiumStatus();
            }}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
          >
            Refresh Events
          </button>
        </div>

        {fetching ? (
          <p className="text-slate-400">Loading events...</p>
        ) : events.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-slate-400">
            No events found. Create your first event.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <div
                key={event._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60"
              >
                <img
                  src={event.banner}
                  alt={event.title}
                  className="h-44 w-full object-cover"
                />

                <div className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold">{event.title}</h3>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                        event.status
                      )}`}
                    >
                      {event.status || "pending"}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-slate-400">
                    {event.category} · {event.location}
                  </p>

                  <p className="mt-2 text-sm text-slate-400">
                    Date: {event.date}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-bold">
                      ${Number(event.ticketPrice || 0).toFixed(2)}
                    </span>

                    <span className="text-xs text-slate-400">
                      Available seats: {event.availableSeats}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm text-slate-400">
                    {event.description}
                  </p>

                  <div className="mt-5 flex gap-3 border-t border-white/10 pt-4">
                    <button
                      onClick={() => handleEdit(event)}
                      disabled={loading || deletingId === event._id}
                      className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(event._id)}
                      disabled={deletingId === event._id || loading}
                      className="flex-1 rounded-lg bg-red-600/90 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {deletingId === event._id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

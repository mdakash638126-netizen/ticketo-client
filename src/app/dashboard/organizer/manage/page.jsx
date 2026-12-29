
"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const CATEGORIES = [
  "Music",
  "Tech",
  "Sports",
  "Arts",
  "Business",
  "Food",
  "Other",
];

const LOCATIONS = [
  "New York",
  "San Francisco",
  "London",
  "Dhaka",
  "Tokyo",
  "Berlin",
  "Online",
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

export default function ManageEventsPage() {
  const { data: session, isPending } = authClient.useSession();

  const [events, setEvents] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingEventId, setEditingEventId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");

  const [formData, setFormData] = useState(INITIAL_FORM_DATA);

  const organizerEmail = session?.user?.email;

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // Load Organizer's Events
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

  useEffect(() => {
    if (!isPending && organizerEmail) {
      loadEvents();
    } else if (!isPending) {
      setFetching(false);
    }
  }, [isPending, organizerEmail, loadEvents]);

  // Handle Input Change
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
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

  // Cancel Edit
  const resetForm = () => {
    setFormData(INITIAL_FORM_DATA);
    setEditingEventId(null);
    setShowForm(false);
  };

  // Update Event
  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!organizerEmail) {
      setMessage("Please login first.");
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

      const response = await fetch(
        `${API_URL}/api/events/${editingEventId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(eventData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Event update failed.");
      }

      setMessage("Event updated successfully!");

      resetForm();
      await loadEvents();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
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

      setEvents((prev) =>
        prev.filter((event) => event._id !== eventId)
      );

      setMessage("Event deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Status Styles
  const getStatusStyle = (status) => {
    switch ((status || "pending").toLowerCase()) {
      case "approved":
        return "border border-green-500/30 bg-green-500/10 text-green-400";

      case "rejected":
        return "border border-red-500/30 bg-red-500/10 text-red-400";

      case "pending":
      default:
        return "border border-yellow-500/30 bg-yellow-500/10 text-yellow-400";
    }
  };

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-slate-900/50 px-3 py-3 text-sm text-white outline-none focus:border-pink-500";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  if (isPending) {
    return <div className="p-8 text-white">Loading...</div>;
  }

  if (!organizerEmail) {
    return <div className="p-8 text-white">Please login first.</div>;
  }

  return (
    <div className="min-h-screen p-6 text-white">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Manage Events</h1>

          <p className="mt-1 text-sm text-slate-400">
            View, update and delete your events.
          </p>
        </div>

        <button
          onClick={loadEvents}
          disabled={fetching}
          className="rounded-xl border border-white/10 px-5 py-3 font-semibold text-slate-300 transition hover:bg-white/5 disabled:opacity-50"
        >
          {fetching ? "Refreshing..." : "Refresh Events"}
        </button>
      </div>

      {/* Message */}
      {message && (
        <div className="mt-5 rounded-xl border border-white/10 bg-slate-900 p-4 text-sm">
          {message}
        </div>
      )}

      {/* Edit Form */}
      {showForm && (
        <div className="mt-6 max-w-3xl rounded-2xl border border-white/5 bg-slate-900/60 shadow-2xl">

          <div className="flex items-center justify-between border-b border-white/5 p-6">
            <div>
              <h2 className="text-xl font-bold">Edit Event</h2>

              <p className="mt-1 text-xs text-slate-400">
                Update your event information.
              </p>
            </div>

            <button
              onClick={resetForm}
              className="rounded-lg border border-white/10 px-3 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
              Close
            </button>
          </div>

          <div className="p-6">
            <form onSubmit={handleUpdate} className="space-y-4">

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Event Title</label>

                  <input
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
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
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className={labelClass}>Available Seats</label>

                  <input
                    name="availableSeats"
                    type="number"
                    min="1"
                    value={formData.availableSeats}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Description</label>

                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className={`${inputClass} min-h-[120px]`}
                  required
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-gradient-to-r from-pink-500 to-indigo-600 px-6 py-3 font-bold text-white disabled:opacity-50"
                >
                  {loading ? "Updating..." : "Update Event"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-white/10 px-6 py-3 font-semibold text-slate-300 hover:bg-white/5"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Events List */}
      <div className="mt-8">

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Your Events ({events.length})
          </h2>
        </div>

        {fetching ? (
          <div className="py-10 text-center text-slate-400">
            Loading events...
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-10 text-center text-slate-400">
            <h3 className="text-lg font-semibold text-white">
              No Events Found
            </h3>

            <p className="mt-2 text-sm">
              Your created events will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

            {events.map((event) => (
              <div
                key={event._id}
                className="overflow-hidden rounded-2xl border border-white/10 bg-slate-900/60 transition hover:border-white/20"
              >

                <img
                  src={event.banner}
                  alt={event.title}
                  className="h-48 w-full object-cover"
                />

                <div className="p-5">

                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold">
                      {event.title}
                    </h3>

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

                  <p className="mt-3 text-sm text-slate-400">
                    Date: {event.date}
                  </p>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-bold">
                      ${Number(event.ticketPrice || 0).toFixed(2)}
                    </span>

                    <span className="text-xs text-slate-400">
                      Seats: {event.availableSeats}
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm text-slate-400">
                    {event.description}
                  </p>

                  {/* Edit and Delete */}
                  <div className="mt-5 flex gap-3 border-t border-white/10 pt-4">

                    <button
                      onClick={() => handleEdit(event)}
                      disabled={loading || deletingId === event._id}
                      className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(event._id)}
                      disabled={deletingId === event._id || loading}
                      className="flex-1 rounded-lg bg-red-600/90 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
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

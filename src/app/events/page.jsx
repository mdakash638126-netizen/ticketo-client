
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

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

export default function EventsBoard() {
  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEvents = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      if (filters.search?.trim()) {
        params.set("search", filters.search.trim());
      }

      if (filters.category) {
        params.set("category", filters.category);
      }

      if (filters.location) {
        params.set("location", filters.location);
      }

      const query = params.toString();

      const response = await fetch(
        `${API_URL}/api/events${query ? `?${query}` : ""}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load events.");
      }

      if (!Array.isArray(data)) {
        throw new Error("Invalid events response from server.");
      }

      setEvents(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const handleSearch = (e) => {
    e.preventDefault();

    loadEvents({
      search,
      category,
      location,
    });
  };

  const handleReset = () => {
    setSearch("");
    setCategory("");
    setLocation("");
    loadEvents({});
  };

  const formatDate = (date) => {
    if (!date) return "Date not available";

    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-[#080914] px-5 py-12 text-white md:px-8 lg:px-12">

      {/* Page Heading */}
      <section className="mx-auto max-w-[1500px]">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
          Browse Premium Events
        </h1>

        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-400 md:text-lg">
          Search, filter, and discover state-of-the-art events.
          Find your next unforgettable experience.
        </p>
      </section>

      {/* Search and Filters */}
      <section className="mx-auto mt-16 max-w-[1500px] rounded-[28px] border border-white/10 bg-gradient-to-r from-[#0c1020] to-[#100b1c] p-5 shadow-2xl md:p-8">

        <form
          onSubmit={handleSearch}
          className="grid grid-cols-1 items-end gap-5 lg:grid-cols-[1fr_1fr_1fr_auto_auto]"
        >
          {/* Search */}
          <div>
            <label className="mb-3 block text-sm font-bold uppercase tracking-wide text-slate-400">
              Search Title
            </label>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search keyword..."
              className="h-[58px] w-full rounded-2xl border border-white/10 bg-[#101729] px-4 text-white outline-none transition placeholder:text-slate-500 focus:border-pink-500"
            />
          </div>

          {/* Category */}
          <div>
            <label className="mb-3 block text-sm font-bold uppercase tracking-wide text-slate-400">
              Category
            </label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-[58px] w-full rounded-2xl border border-white/10 bg-[#101729] px-4 text-white outline-none focus:border-pink-500"
            >
              <option value="">All Categories</option>

              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Location */}
          <div>
            <label className="mb-3 block text-sm font-bold uppercase tracking-wide text-slate-400">
              Location
            </label>

            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="h-[58px] w-full rounded-2xl border border-white/10 bg-[#101729] px-4 text-white outline-none focus:border-pink-500"
            >
              <option value="">All Locations</option>

              {LOCATIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {/* Apply Filters */}
          <button
            type="submit"
            disabled={loading}
            className="h-[58px] rounded-full bg-gradient-to-r from-pink-500 to-violet-600 px-8 font-bold text-white shadow-lg shadow-pink-500/20 transition hover:scale-[1.02] disabled:opacity-50"
          >
            Apply Filters
          </button>

          {/* Reset */}
          <button
            type="button"
            onClick={handleReset}
            title="Reset filters"
            className="h-[58px] rounded-full border border-white/10 px-5 text-2xl text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            ↻
          </button>
        </form>
      </section>

      {/* Events */}
      <section className="mx-auto mt-14 max-w-[1500px]">

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-2xl font-bold">
            Discover Events
          </h2>

          {!loading && (
            <p className="text-sm text-slate-400">
              {events.length} events found
            </p>
          )}
        </div>

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-[28px] border border-white/10 bg-[#10111d]"
              >
                <div className="h-60 bg-white/5" />
                <div className="space-y-4 p-6">
                  <div className="h-6 w-2/3 rounded bg-white/10" />
                  <div className="h-4 w-1/2 rounded bg-white/10" />
                  <div className="h-4 w-1/3 rounded bg-white/10" />
                  <div className="h-12 rounded bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-8 text-center text-red-300">
            <p>{error}</p>

            <button
              onClick={() => loadEvents({ search, category, location })}
              className="mt-4 underline"
            >
              Try again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 p-16 text-center">
            <h3 className="text-xl font-bold">
              No Events Found
            </h3>

            <p className="mt-2 text-slate-400">
              Try another search or change your filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">

            {events.map((event) => (
              <article
                key={event._id}
                className="group overflow-hidden rounded-[28px] border border-white/10 bg-[#10111d] transition duration-300 hover:-translate-y-1 hover:border-pink-500/40 hover:shadow-2xl hover:shadow-pink-500/10"
              >
                {/* Banner */}
                <Link
                  href={`/events/${event._id}`}
                  className="relative block h-60 overflow-hidden bg-slate-900"
                >
                  <img
                    src={event.banner || "/images/event-placeholder.png"}
                    alt={event.title || "Event banner"}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "/images/event-placeholder.png";
                    }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-5 top-5 rounded-full border border-pink-400/20 bg-[#090914]/90 px-4 py-2 text-xs font-bold uppercase tracking-wide text-pink-400">
                    {event.category || "Other"}
                  </span>
                </Link>

                {/* Card Content */}
                <div className="p-6">

                  <h3 className="line-clamp-1 text-xl font-bold transition group-hover:text-pink-400">
                    {event.title}
                  </h3>

                  <div className="mt-4 space-y-3 text-sm text-slate-400">
                    <p>
                      <span className="mr-2 text-pink-400">▦</span>
                      {formatDate(event.date)}
                    </p>

                    <p>
                      <span className="mr-2 text-pink-400">●</span>
                      {event.location || "Location not available"}
                    </p>

                    <p>
                      <span className="mr-2 text-pink-400">♙</span>
                      {Number(event.availableSeats || 0)} seats available
                    </p>
                  </div>

                  {/* Price and Details */}
                  <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">
                    <div>
                      <p className="text-xs text-slate-500">
                        Ticket Price
                      </p>

                      <p className="mt-1 text-2xl font-extrabold text-pink-400">
                        ${Number(event.ticketPrice || 0).toFixed(2)}
                      </p>
                    </div>

                    <Link
                      href={`/events/${event._id}`}
                      className="rounded-full bg-gradient-to-r from-pink-500 to-violet-600 px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              </article>
            ))}

          </div>
        )}
      </section>
    </main>
  );
}

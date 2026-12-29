
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  FaUser,
  FaSignOutAlt,
  FaThLarge,
} from "react-icons/fa";

import Logo from "./Logo";
import { authClient } from "@/lib/auth-client";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const dropdownRef = useRef(null);

  const user = session?.user;
  const isLoggedIn = !!user;

  const role = user?.role || "attendee";

  const dashboardPath =
    role === "admin"
      ? "/dashboard/admin"
      : role === "organizer"
      ? "/dashboard/organizer"
      : "/dashboard/attendee";

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Logout
  const handleLogout = async () => {
    setLogoutLoading(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        console.error("Logout Error:", error);
        return;
      }

      setDropdownOpen(false);
      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Logout Error:", error);
    } finally {
      setLogoutLoading(false);
    }
  };

  // Avoid showing incorrect login buttons while session is loading
  if (isPending) {
    return (
      <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/65 backdrop-blur-md py-3.5 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Logo />
          <div className="w-20 h-9 rounded-xl bg-white/5 animate-pulse" />
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/65 backdrop-blur-md py-3.5 px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between">

        {/* LOGO */}
        <Logo />

        {/* NAVIGATION LINKS */}
        <div className="hidden sm:flex items-center gap-8">

          <Link
            href="/"
            className={`text-sm font-medium transition-colors ${
              pathname === "/"
                ? "text-pink-500 font-semibold"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Home
          </Link>

          <Link
            href="/events"
            className={`text-sm font-medium transition-colors ${
              pathname.startsWith("/events")
                ? "text-pink-500 font-semibold"
                : "text-slate-300 hover:text-white"
            }`}
          >
            Browse Events
          </Link>

          {isLoggedIn && (
            <Link
              href={dashboardPath}
              className={`text-sm font-medium transition-colors ${
                pathname.startsWith("/dashboard")
                  ? "text-pink-500 font-semibold"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Dashboard
            </Link>
          )}
        </div>

        {/* RIGHT ACTIONS */}
        <div className="flex items-center gap-4">

          {/* LOGGED OUT */}
          {!isLoggedIn && (
            <div className="flex items-center gap-3">

              <Link
                href="/login"
                className="inline-flex items-center justify-center font-semibold text-xs text-slate-300 hover:text-white h-9 px-4 rounded-xl hover:bg-white/5 transition"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center justify-center font-semibold text-xs bg-gradient-to-r from-pink-500 to-indigo-600 text-white shadow-lg shadow-pink-500/10 hover:shadow-pink-500/20 transition h-9 px-4 rounded-xl"
              >
                Sign Up
              </Link>

            </div>
          )}

          {/* LOGGED IN */}
          {isLoggedIn && (
            <div className="relative" ref={dropdownRef}>

              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center transition-transform hover:scale-105 outline-none cursor-pointer"
                aria-label="Open user menu"
                aria-expanded={dropdownOpen}
              >
                {user.image ? (
                  <img
                    className="w-9 h-9 rounded-full object-cover border border-pink-500 shadow-md shadow-pink-500/10"
                    src={user.image}
                    alt={user.name || "User"}
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full border border-pink-500 bg-slate-800 flex items-center justify-center text-white font-bold">
                    {user.name?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                )}
              </button>

              {/* DROPDOWN */}
              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-slate-900/95 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-xl py-2 z-[55] animate-in fade-in slide-in-from-top-2 duration-200">

                  {/* USER INFO */}
                  <div className="px-4 py-2.5 border-b border-white/5 mb-1.5 cursor-default">

                    <p className="text-[10px] text-pink-400 font-bold uppercase tracking-wider">
                      {role} Account
                    </p>

                    <p className="font-bold text-white text-sm mt-0.5">
                      {user.name || "User"}
                    </p>

                    <p className="text-[11px] text-slate-400 truncate mt-0.5">
                      {user.email}
                    </p>

                  </div>

                  {/* DASHBOARD */}
                  <Link
                    href={dashboardPath}
                    onClick={() => setDropdownOpen(false)}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition"
                  >
                    <FaThLarge className="text-slate-400 text-sm shrink-0" />
                    <span>My Dashboard</span>
                  </Link>

                  {/* PROFILE */}
                  <Link
                    href={dashboardPath}
                    onClick={() => setDropdownOpen(false)}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 transition"
                  >
                    <FaUser className="text-slate-400 text-sm shrink-0" />
                    <span>Profile Settings</span>
                  </Link>

                  <div className="border-t border-white/5 my-1.5" />

                  {/* LOGOUT */}
                  <button
                    onClick={handleLogout}
                    disabled={logoutLoading}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/5 transition disabled:opacity-50"
                  >
                    <FaSignOutAlt className="text-sm shrink-0 text-red-400" />
                    <span>
                      {logoutLoading ? "Logging Out..." : "Log Out"}
                    </span>
                  </button>

                </div>
              )}

            </div>
          )}

        </div>
      </div>
    </nav>
  );
}

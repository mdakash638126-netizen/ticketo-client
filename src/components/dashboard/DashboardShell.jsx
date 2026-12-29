
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FaTicketAlt,
  FaUser,
  FaSignOutAlt,
  FaThLarge,
  FaCreditCard,
  FaBuilding,
  FaCalendarAlt,
  FaPlus,
  FaChartLine,
  FaUsers,
  FaClipboardCheck,
  FaCog,
  FaHome,
  FaBars,
  FaTimes,
  FaCrown,
} from "react-icons/fa";

import { authClient } from "@/lib/auth-client";

const navigation = {
  attendee: [
    { label: "Overview", href: "/dashboard/attendee", icon: FaThLarge },
    { label: "My Bookins", href: "/dashboard/attendee/bookings", icon: FaTicketAlt },
    { label: "Payments", href: "/dashboard/attendee/payments", icon: FaCreditCard },
    { label: "Profile Settings", href: "/dashboard/attendee/profile", icon: FaUser },
  ],

  organizer: [
    { label: "Overview", href: "/dashboard/organizer", icon: FaThLarge },
    { label: "My Organization", href: "/dashboard/organizer/organization", icon: FaBuilding },
    { label: "Create Event", href: "/dashboard/organizer/events", icon: FaPlus },
    { label: "Manage Events", href: "/dashboard/organizer/manage", icon: FaCalendarAlt },
    { label: "Bookings", href: "/dashboard/organizer/bookings", icon: FaTicketAlt },
    { label: "Revenue", href: "/dashboard/organizer/revenue", icon: FaChartLine },
    { label: "Premium Upgrade", href: "/dashboard/organizer/premium", icon: FaCrown },
  ],

  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: FaThLarge },
    { label: "Manage Users", href: "/dashboard/admin/users", icon: FaUsers },
    { label: "Manage Events", href: "/dashboard/admin/events", icon: FaCalendarAlt },
    { label: "Event Moderation", href: "/dashboard/admin/moderation", icon: FaClipboardCheck },
    { label: "Organizations", href: "/dashboard/admin/organizations", icon: FaBuilding },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: FaCreditCard },
    { label: "Analytics", href: "/dashboard/admin/analytics", icon: FaChartLine },
    { label: "Settings", href: "/dashboard/admin/settings", icon: FaCog },
  ],
};

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const user = session?.user;
  const role = user?.role || "attendee";

  const rolePath = {
    attendee: "/dashboard/attendee",
    organizer: "/dashboard/organizer",
    admin: "/dashboard/admin",
  };

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!rolePath[role]) {
      router.replace("/");
      return;
    }

    if (!pathname.startsWith(rolePath[role])) {
      router.replace(rolePath[role]);
    }
  }, [isPending, user, role, pathname, router]);

  const handleLogout = async () => {
    setLogoutLoading(true);

    try {
      const { error } = await authClient.signOut();

      if (error) {
        console.error(error);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLogoutLoading(false);
    }
  };

  if (isPending || !user || !rolePath[role] || !pathname.startsWith(rolePath[role])) {
    return (
      <div className="min-h-screen bg-[#080b17] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-pink-500/20 border-t-pink-500 rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 text-sm mt-4">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const menuItems = navigation[role] || navigation.attendee;

  const displayName = user.name || user.email?.split("@")[0] || "User";

  return (
    <div className="min-h-screen bg-[#080b17] text-white">

      {/* MOBILE HEADER */}
      <div className="lg:hidden sticky top-0 z-40 bg-[#080b17]/95 backdrop-blur-xl border-b border-white/10 px-5 py-4 flex justify-between items-center">
        <Link href="/" className="text-2xl font-black tracking-tight">
          <span className="text-white">Tick</span>
          <span className="text-pink-500">eto</span>
        </Link>

        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-xl bg-white/5 text-white"
          aria-label="Toggle dashboard menu"
        >
          {mobileOpen ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      <div className="flex min-h-screen">

        {/* SIDEBAR */}
        <aside
          className={`
            fixed lg:sticky top-0 left-0 z-50
            w-[270px] h-screen
            bg-[#050817] border-r border-white/[0.07]
            flex flex-col transition-transform duration-300
            ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
            lg:translate-x-0
          `}
        >

          {/* LOGO */}
          <div className="h-[105px] flex items-center px-7 border-b border-white/[0.07]">
            <Link href="/" className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-pink-500/20">
                <FaTicketAlt className="text-white text-xl" />
              </div>

              <span className="text-2xl font-black tracking-tight">
                Tick<span className="text-pink-500">eto</span>
              </span>
            </Link>
          </div>

          {/* USER PROFILE */}
          <div className="px-5 py-7 border-b border-white/[0.07]">
            <div className="flex items-center gap-3">
              {user.image ? (
                <img
                  src={user.image}
                  alt={displayName}
                  className="w-12 h-12 rounded-full object-cover border-2 border-pink-500"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-lg">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="min-w-0">
                <h3 className="text-white font-bold truncate">
                  {displayName}
                </h3>

                <p className="text-pink-400 text-xs font-bold uppercase tracking-wider mt-1">
                  {role}
                </p>
              </div>
            </div>
          </div>

          {/* NAVIGATION */}
          <div className="flex-1 overflow-y-auto px-3 py-6">
            <p className="text-[11px] text-slate-500 font-bold uppercase tracking-[2px] px-3 mb-5">
              Navigation
            </p>

            <div className="space-y-2">
              {menuItems.map((item) => {
                const Icon = item.icon;

                const active =
                  pathname === item.href ||
                  (item.href !== rolePath[role] &&
                    pathname.startsWith(item.href + "/"));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`
                      flex items-center gap-4 px-3 py-3.5 rounded-2xl
                      text-sm font-semibold transition-all duration-200
                      ${
                        active
                          ? "bg-gradient-to-r from-pink-600/30 to-purple-600/20 border border-pink-500/20 text-white shadow-lg shadow-pink-500/5"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }
                    `}
                  >
                    <span
                      className={`
                        w-10 h-10 rounded-xl flex items-center justify-center
                        ${
                          active
                            ? "bg-gradient-to-br from-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/20"
                            : "bg-slate-900 text-slate-400"
                        }
                      `}
                    >
                      <Icon />
                    </span>

                    <span className="flex-1">{item.label}</span>

                    {active && (
                      <span className="w-2 h-2 rounded-full bg-pink-400" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* BOTTOM LINKS */}
          <div className="border-t border-white/[0.07] p-3 space-y-2">

            <Link
              href="/"
              className="flex items-center gap-4 px-3 py-3.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition text-sm font-semibold"
            >
              <span className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                <FaHome />
              </span>
              Back to Site
            </Link>

            <button
              onClick={handleLogout}
              disabled={logoutLoading}
              className="w-full flex items-center gap-4 px-3 py-3.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/5 transition text-sm font-semibold disabled:opacity-50"
            >
              <span className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center">
                <FaSignOutAlt />
              </span>
              {logoutLoading ? "Signing Out..." : "Sign Out"}
            </button>

          </div>
        </aside>

        {/* MOBILE OVERLAY */}
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/60 z-40 lg:hidden"
            aria-label="Close menu"
          />
        )}

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0 p-5 sm:p-8 lg:p-10">
          {children}
        </main>

      </div>
    </div>
  );
}

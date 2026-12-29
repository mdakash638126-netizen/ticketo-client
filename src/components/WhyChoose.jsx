
"use client";

import { motion, useReducedMotion } from "motion/react";
import { FaAward, FaShieldAlt, FaUsers, FaArrowRight } from "react-icons/fa";

const features = [
  {
    icon: FaAward,
    number: "01",
    title: "Premium Events Only",
    description:
      "Every event is carefully reviewed and moderated to ensure authentic experiences and quality events for everyone.",
    color: "pink",
    gradient: "from-pink-500 to-rose-500",
    bg: "bg-pink-500/10",
    text: "text-pink-400",
    border: "group-hover:border-pink-500/40",
    glow: "bg-pink-500/10",
  },
  {
    icon: FaShieldAlt,
    number: "02",
    title: "100% Secure Checkout",
    description:
      "Enjoy smooth and secure ticket transactions with Stripe-powered checkout and reliable payment processing.",
    color: "violet",
    gradient: "from-violet-500 to-indigo-500",
    bg: "bg-violet-500/10",
    text: "text-violet-400",
    border: "group-hover:border-violet-500/40",
    glow: "bg-violet-500/10",
  },
  {
    icon: FaUsers,
    number: "03",
    title: "Organizer Analytics",
    description:
      "Manage events efficiently with dedicated dashboards, attendee information, ticket sales, and revenue insights.",
    color: "purple",
    gradient: "from-purple-500 to-fuchsia-500",
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "group-hover:border-purple-500/40",
    glow: "bg-purple-500/10",
  },
];

export default function WhyChoose() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative w-full overflow-hidden px-6 py-24">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute left-0 top-20 h-72 w-72 rounded-full bg-pink-600/5 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-violet-600/5 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section Heading */}
        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mb-16 text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-pink-500/20 bg-pink-500/10 px-4 py-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-pink-400" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-pink-400">
              The Ticketo Advantage
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-5xl">
            Why Choose{" "}
            <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-violet-500 bg-clip-text text-transparent">
              Ticketo?
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            Everything you need for unforgettable events. Discover a smarter,
            safer, and easier way to experience event management.
          </p>
        </motion.div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.number}
                initial={
                  shouldReduceMotion
                    ? false
                    : { opacity: 0, y: 45 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.65,
                  delay: shouldReduceMotion ? 0 : index * 0.15,
                }}
                whileHover={shouldReduceMotion ? undefined : { y: -10 }}
                className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-[#11111f]/80 p-8 backdrop-blur-xl transition-colors duration-500 ${feature.border}`}
              >
                {/* Hover Glow */}
                <div
                  className={`pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full ${feature.glow} opacity-0 blur-[65px] transition-opacity duration-500 group-hover:opacity-100`}
                />

                {/* Card Number */}
                <div className="relative mb-8 flex items-center justify-between">
                  <div
                    className={`flex h-16 w-16 items-center justify-center rounded-2xl ${feature.bg} ${feature.text} transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110`}
                  >
                    <Icon size={30} />
                  </div>

                  <span className="text-5xl font-black text-white/[0.06] transition-colors duration-500 group-hover:text-white/10">
                    {feature.number}
                  </span>
                </div>

                {/* Card Content */}
                <div className="relative">
                  <h3 className="mb-4 text-xl font-bold text-white transition-colors group-hover:text-pink-300 md:text-2xl">
                    {feature.title}
                  </h3>

                  <p className="text-sm leading-7 text-slate-400">
                    {feature.description}
                  </p>
                </div>

                {/* Bottom Decoration */}
                <div className="relative mt-8 flex items-center justify-between border-t border-white/10 pt-6">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-1.5 w-8 rounded-full bg-gradient-to-r ${feature.gradient}`}
                    />
                    <span className="h-1.5 w-2 rounded-full bg-white/20" />
                  </div>

                  <FaArrowRight
                    className={`text-sm ${feature.text} transition-transform duration-300 group-hover:translate-x-2`}
                  />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

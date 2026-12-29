
"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { FaQuoteLeft, FaStar } from "react-icons/fa";

const testimonials = [
  {
    name: "Sarah Jenkins",
    role: "Director, TechVibe Events",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330",
    review:
      "Creating events with Ticketo has completely transformed how our organization connects with tech enthusiasts. Setting up ticket pricing and tracking seat availability takes seconds, and Stripe handles the checkout seamlessly.",
  },
  {
    name: "Marcus Brody",
    role: "Fervent Event Attendee",
    image:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d",
    review:
      "As an attendee, I appreciate the modern, clean interface. Searching and filtering by category or location works instantly, and my dashboard keeps all my ticket barcodes and payment history perfectly organized.",
  },
];

export default function Testimonials() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative w-full overflow-hidden px-6 py-24">
      {/* Background Glow */}
      <div className="pointer-events-none absolute left-0 top-1/3 h-64 w-64 rounded-full bg-pink-600/5 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-violet-600/5 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl">
        {/* Heading */}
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
              What People Say
            </span>
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-5xl">
            Loved by Our{" "}
            <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-violet-500 bg-clip-text text-transparent">
              Community
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-400 md:text-base">
            Don't just take our word for it. Hear from organizers and
            attendees about their experience with Ticketo.
          </p>
        </motion.div>

        {/* Testimonial Cards */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {testimonials.map((item, index) => (
            <motion.div
              key={item.name}
              initial={
                shouldReduceMotion ? false : { opacity: 0, y: 40 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.65,
                delay: shouldReduceMotion ? 0 : index * 0.15,
              }}
              whileHover={shouldReduceMotion ? undefined : { y: -8 }}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-[#11111f]/75 p-8 shadow-xl shadow-black/10 backdrop-blur-xl transition-colors duration-300 hover:border-pink-500/30 md:p-10"
            >
              {/* Quote Icon */}
              <div className="mb-7 flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-500/15 to-violet-500/15 text-pink-400 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                  <FaQuoteLeft size={22} />
                </div>

                <div className="flex gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <FaStar key={i} size={14} />
                  ))}
                </div>
              </div>

              {/* Review */}
              <p className="mb-9 text-base leading-8 text-slate-300">
                “{item.review}”
              </p>

              {/* Divider */}
              <div className="mb-7 h-px w-full bg-gradient-to-r from-pink-500/30 via-violet-500/20 to-transparent" />

              {/* User Profile */}
              <div className="flex items-center gap-4">
                <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border-2 border-pink-500/40 p-0.5 transition-transform duration-300 group-hover:scale-110">
                  <Image
                    src={item.image}
                    alt={item.name}
                    width={56}
                    height={56}
                    unoptimized
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>

                <div>
                  <h4 className="font-bold text-white transition-colors group-hover:text-pink-300">
                    {item.name}
                  </h4>
                  <p className="mt-1 text-xs font-semibold text-pink-400">
                    {item.role}
                  </p>
                </div>

                <div className="ml-auto hidden rounded-full border border-green-500/20 bg-green-500/10 px-3 py-1.5 sm:block">
                  <span className="text-xs font-medium text-green-400">
                    Community
                  </span>
                </div>
              </div>

              {/* Hover Decoration */}
              <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-pink-500/10 opacity-0 blur-[60px] transition-opacity duration-500 group-hover:opacity-100" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

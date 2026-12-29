
"use client";

import { motion, useReducedMotion } from "motion/react";
import { Button } from "@heroui/react";
import Link from "next/link";
import {
  FaRocket,
  FaTicketAlt,
  FaStar,
  FaCalendarAlt,
  FaMusic,
} from "react-icons/fa";

const Hero = () => {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut" },
    },
  };

  return (
    <section className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-[#080914] px-6 py-24">

      {/* Background Glow */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, 80, -30, 0],
                  y: [0, -40, 30, 0],
                  scale: [1, 1.2, 0.9, 1],
                }
          }
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-[15%] top-[10%] h-[350px] w-[350px] rounded-full bg-pink-600/15 blur-[120px]"
        />

        <motion.div
          animate={
            shouldReduceMotion
              ? {}
              : {
                  x: [0, -60, 40, 0],
                  y: [0, 50, -30, 0],
                  scale: [1, 0.85, 1.15, 1],
                }
          }
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[5%] right-[10%] h-[400px] w-[400px] rounded-full bg-indigo-600/15 blur-[130px]"
        />

        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:35px_35px] opacity-30" />
      </div>

      {/* Floating Ticket Card - Left */}
      <motion.div
        initial={{ opacity: 0, x: -80, rotate: -15 }}
        animate={{ opacity: 1, x: 0, rotate: -10 }}
        transition={{ duration: 1, delay: 0.5 }}
        className="absolute left-[5%] top-[22%] z-10 hidden md:block"
      >
        <motion.div
          animate={shouldReduceMotion ? {} : { y: [0, -18, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="w-48 rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-2xl shadow-pink-500/10 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <FaTicketAlt className="text-2xl text-pink-400" />
            <span className="rounded-full bg-pink-500/10 px-2 py-1 text-[10px] text-pink-400">
              EVENT PASS
            </span>
          </div>
          <p className="mt-5 text-sm font-bold text-white">Live Music Night</p>
          <p className="mt-1 text-xs text-slate-400">Premium Experience</p>
          <div className="mt-4 border-t border-dashed border-white/20 pt-3 text-xs text-slate-400">
            YOUR NEXT EXPERIENCE
          </div>
        </motion.div>
      </motion.div>

      {/* Floating Event Card - Right */}
      <motion.div
        initial={{ opacity: 0, x: 80, rotate: 15 }}
        animate={{ opacity: 1, x: 0, rotate: 8 }}
        transition={{ duration: 1, delay: 0.7 }}
        className="absolute right-[5%] bottom-[20%] z-10 hidden md:block"
      >
        <motion.div
          animate={shouldReduceMotion ? {} : { y: [0, 18, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="w-48 rounded-2xl border border-white/10 bg-white/[0.06] p-4 shadow-2xl shadow-indigo-500/10 backdrop-blur-xl"
        >
          <div className="flex items-center justify-between">
            <FaCalendarAlt className="text-2xl text-indigo-400" />
            <FaStar className="text-yellow-400" />
          </div>
          <p className="mt-5 text-sm font-bold text-white">Discover Events</p>
          <p className="mt-1 text-xs text-slate-400">Find your next moment</p>
          <div className="mt-4 flex items-center gap-2">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-400" />
            <span className="text-xs text-slate-400">Explore now</span>
          </div>
        </motion.div>
      </motion.div>

      {/* Main Content */}
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: {
            transition: { staggerChildren: 0.18 },
          },
        }}
        className="relative z-20 mx-auto max-w-5xl space-y-8 text-center"
      >
        {/* Badge */}
        <motion.div variants={fadeUp}>
          <div className="inline-flex items-center gap-2 rounded-full border border-pink-500/30 bg-pink-500/5 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-pink-400 shadow-lg shadow-pink-500/5">
            <FaRocket />
            Introducing Ticketo v2.0
            <motion.span
              animate={shouldReduceMotion ? {} : { opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="h-1.5 w-1.5 rounded-full bg-pink-400"
            />
          </div>
        </motion.div>

        {/* Heading */}
        <motion.h1
          variants={fadeUp}
          className="text-5xl font-extrabold leading-tight tracking-tight text-white md:text-7xl"
        >
          Discover Premium Events &{" "}
          <span className="relative inline-block bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
            Book Tickets
            <motion.span
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 1, delay: 1.2 }}
              className="absolute -bottom-2 left-0 h-1 w-full origin-left rounded-full bg-gradient-to-r from-pink-500 to-indigo-500"
            />
          </span>{" "}
          Seamlessly
        </motion.h1>

        {/* Description */}
        <motion.p
          variants={fadeUp}
          className="mx-auto max-w-3xl text-lg leading-relaxed text-slate-400 md:text-xl"
        >
          Ticketo links passionate organizers with eager attendees. Browse
          local festivals, grand music nights, elite business seminars, and
          everything in between.
        </motion.p>

        {/* Buttons */}
        <motion.div
          variants={fadeUp}
          className="flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link href="/events" className="w-full sm:w-auto">
            <Button
              className="h-14 w-full bg-gradient-to-r from-pink-500 to-indigo-600 px-8 text-md font-bold text-white shadow-lg shadow-pink-500/25 sm:w-auto"
              radius="full"
            >
              <motion.span
                whileHover={shouldReduceMotion ? {} : { scale: 1.08 }}
                className="flex items-center gap-2"
              >
                <FaTicketAlt />
                Explore Events
              </motion.span>
            </Button>
          </Link>

          <Link href="/" className="w-full sm:w-auto">
            <Button
              variant="bordered"
              className="h-14 w-full border-2 border-white/10 px-8 text-md font-semibold text-white hover:border-pink-500/50 hover:bg-white/5 sm:w-auto"
              radius="full"
            >
              <FaMusic />
              Create Organization
            </Button>
          </Link>
        </motion.div>

        {/* Bottom Trust Text */}
        <motion.div
          variants={fadeUp}
          className="flex items-center justify-center gap-2 pt-3 text-sm text-slate-500"
        >
          <FaStar className="text-yellow-400" />
          Discover experiences. Create memories.
        </motion.div>
      </motion.div>

      {/* Bottom Decoration */}
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-pink-500/50 to-transparent" />
    </section>
  );
};

export default Hero;

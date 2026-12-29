
"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FaCalendarCheck, FaUsers, FaBuilding } from "react-icons/fa";

const statistics = [
  {
    key: "totalEvents",
    label: "Premium Events Held",
    icon: FaCalendarCheck,
    suffix: "+",
  },
  {
    key: "totalAttendees",
    label: "Happy Attendees",
    icon: FaUsers,
    suffix: "+",
  },
  {
    key: "totalOrgs",
    label: "Vetted Organizations",
    icon: FaBuilding,
    suffix: "+",
  },
];

function AnimatedCounter({ value, suffix = "", reduceMotion }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const target = Math.max(0, Number(value) || 0);

    if (reduceMotion) {
      setCount(target);
      return;
    }

    let frame;
    const duration = 1400;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 4);

      setCount(Math.floor(target * eased));

      if (progress < 1) {
        frame = requestAnimationFrame(animate);
      } else {
        setCount(target);
      }
    };

    frame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frame);
  }, [value, reduceMotion]);

  return (
    <>
      {count.toLocaleString("en-US")}
      {suffix}
    </>
  );
}

export default function Statistics({ stats = {} }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative w-full overflow-hidden border-y border-white/5 bg-gradient-to-r from-pink-900/10 via-indigo-900/10 to-purple-900/10 py-20">
      {/* Background Glow */}
      <div className="pointer-events-none absolute left-1/4 top-0 h-48 w-48 rounded-full bg-pink-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-48 w-48 rounded-full bg-violet-500/10 blur-[100px]" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 md:grid-cols-3">
        {statistics.map((item, index) => {
          const Icon = item.icon;
          const value = stats?.[item.key] ?? 0;

          return (
            <motion.div
              key={item.key}
              initial={
                shouldReduceMotion ? false : { opacity: 0, y: 30 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: 0.6,
                delay: shouldReduceMotion ? 0 : index * 0.15,
              }}
              whileHover={
                shouldReduceMotion ? undefined : { y: -6 }
              }
              className="group rounded-3xl border border-white/10 bg-[#11111f]/60 p-8 text-center shadow-xl shadow-black/10 backdrop-blur-xl transition-colors duration-300 hover:border-pink-500/30"
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-pink-500/20 bg-gradient-to-br from-pink-500/10 to-violet-500/10 text-pink-400 transition-transform duration-300 group-hover:scale-110">
                <Icon size={24} />
              </div>

              <div className="mb-3 bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-5xl font-extrabold tracking-tight text-transparent md:text-6xl">
                <AnimatedCounter
                  value={value}
                  suffix={item.suffix}
                  reduceMotion={shouldReduceMotion}
                />
              </div>

              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 md:text-sm">
                {item.label}
              </p>

              <div className="mx-auto mt-6 h-1 w-12 rounded-full bg-gradient-to-r from-pink-500 to-violet-500 transition-all duration-300 group-hover:w-24" />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

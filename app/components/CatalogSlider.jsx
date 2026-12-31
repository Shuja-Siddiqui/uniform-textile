"use client";

import ButtonUpgradeDemo from "./Button";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";

export default function Catalogslider() {
  const slideData = [
    { largeimg: "/badges/medals-wood.jpg", title: "Precision Medal Collection" },
    { largeimg: "/badges/uniform-medals.jpg", title: "Service Medal Display" },
    { largeimg: "/badges/officer-medals.jpg", title: "Decorated Dress Uniform" },
    { largeimg: "/badges/coat-badges.jpg", title: "Uniform Badges" },
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIndex((i) => (i + 1) % slideData.length);
    }, 7000);
    return () => clearInterval(id);
  }, [slideData.length]);

  return (
    <section className="relative isolate min-h-[58svh] overflow-hidden bg-black sm:min-h-[78svh] lg:min-h-[100svh]">
      <AnimatePresence mode="sync">
        {slideData.map((slide, index) =>
          index === activeIndex ? (
            <motion.div
              key={slide.largeimg}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                src={slide.largeimg}
                alt={slide.title}
                fill
                fetchPriority={index === 0 ? "high" : "auto"}
                loading={index === 0 ? "eager" : "lazy"}
                sizes="100vw"
                className="object-cover object-center"
              />
            </motion.div>
          ) : null
        )}
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-black/25" />

      <div className="relative z-10 mx-auto flex min-h-[58svh] max-w-7xl flex-col justify-end px-4 pt-20 pb-10 sm:min-h-[78svh] sm:px-6 sm:pt-28 sm:pb-20 lg:min-h-[100svh] lg:px-8 lg:pb-24">
        <motion.div
          key={activeIndex}
          initial="hidden"
          animate="show"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
          }}
          className="max-w-3xl"
        >
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 18 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            className="font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl"
          >
            Uniform Textile
          </motion.p>

          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 22 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            className="mt-5 font-heading text-[2.15rem] leading-[1.05] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            Woven for those
            <span className="mt-1 block text-white/55">who served.</span>
          </motion.h1>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 18 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            className="mt-6 max-w-md text-base leading-relaxed text-white/60 sm:text-lg"
          >
            Campaign ribbons and medals from Gujranwala looms. Mil-spec weave
            for commands worldwide.
          </motion.p>

          <motion.div
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
              },
            }}
            className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap"
          >
            <ButtonUpgradeDemo variant="button" />
            <ButtonUpgradeDemo />
          </motion.div>
        </motion.div>

        <div className="mt-10 flex items-center gap-4 sm:mt-14">
          {slideData.map((slide, index) => (
            <button
              key={slide.title}
              type="button"
              aria-label={slide.title}
              aria-current={index === activeIndex}
              onClick={() => setActiveIndex(index)}
              className={`h-px cursor-pointer transition-all duration-500 ${
                activeIndex === index
                  ? "w-14 bg-white"
                  : "w-7 bg-white/30 hover:bg-white/55"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

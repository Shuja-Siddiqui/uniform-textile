"use client";

import { motion } from "motion/react";
import { fadeUp, staggerContainer } from "../../lib/motion";

export default function Manufacturingcard() {
  const manufacturingData = [
    {
      title: "Precision craftsmanship",
      discription:
        "Jacquard looms and hand finishing held to tenth-of-a-millimetre stripe alignment for every production run.",
    },
    {
      title: "MIL-SPEC certified",
      discription:
        "Weaves audited against US, UK, NATO, and Commonwealth standards for width, warp density, and colorfastness.",
    },
    {
      title: "Global fulfillment",
      discription:
        "From Gujranwala to USA, Europe, and Australia. Expedited air dispatch for unit and wholesale orders.",
    },
  ];

  return (
    <motion.div
      className="grid gap-0 border-y border-border md:grid-cols-3"
      variants={staggerContainer}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-80px" }}
    >
      {manufacturingData.map((data, i) => (
        <motion.article
          key={data.title}
          variants={fadeUp}
          className="border-b border-border px-0 py-10 last:border-b-0 md:border-r md:border-b-0 md:px-8 md:py-12 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
        >
          <p className="font-heading text-4xl font-semibold text-primary/35">
            0{i + 1}
          </p>
          <h3 className="mt-6 font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {data.title}
          </h3>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            {data.discription}
          </p>
        </motion.article>
      ))}
    </motion.div>
  );
}

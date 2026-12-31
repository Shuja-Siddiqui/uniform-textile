"use client";

import { motion } from "motion/react";
import { fadeUp, staggerContainer } from "../../lib/motion";

export default function Bespokecard() {
  const bespoke = [
    {
      title: "Raw warp formulation",
      discription:
        "High-density Jacquard warps mapped to 0.1 mm stripe margins with fade-resistant yarn.",
      stage: "01",
    },
    {
      title: "Precision die casting",
      discription:
        "High-relief molds cast in zinc or brass, with silver, gold, or antique bronze plating.",
      stage: "02",
    },
    {
      title: "Compliance auditing",
      discription:
        "Batch checks against MIL-DTL, Royal Navy, and EU specs for weight, stitch, and pin tension.",
      stage: "03",
    },
    {
      title: "Global air dispatch",
      discription:
        "Felt-padded, vacuum sealed, and flown from Lahore / Islamabad to US, UK, and AU hubs.",
      stage: "04",
    },
  ];

  return (
    <motion.div
      className="grid gap-0 border-y border-border sm:grid-cols-2 lg:grid-cols-4"
      variants={staggerContainer}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
    >
      {bespoke.map((data) => (
        <motion.article
          key={data.title}
          variants={fadeUp}
          className="border-b border-border px-0 py-10 last:border-b-0 sm:border-r sm:px-6 sm:odd:[&:nth-child(2n)]:border-r-0 lg:border-b-0 lg:border-r lg:py-12 lg:px-8 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0 lg:odd:[&:nth-child(2n)]:border-r"
        >
          <p className="font-heading text-3xl font-semibold text-primary/35">
            {data.stage}
          </p>
          <h3 className="mt-5 font-heading text-lg font-semibold tracking-tight text-foreground">
            {data.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {data.discription}
          </p>
        </motion.article>
      ))}
    </motion.div>
  );
}

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { PageContainer, PageIntro } from "../components/PageContainer";

export const metadata = {
  title: "Custom Ribbon Builder",
  description:
    "Design a custom military ribbon in millimetres or upload reference artwork for Uniform Textile to match weave, stripe, and color.",
  alternates: {
    canonical: "/builders",
  },
  openGraph: {
    title: "Custom Ribbon Builder | Uniform Textile",
    description:
      "Design a custom military ribbon in millimetres or upload reference artwork for Uniform Textile to match weave, stripe, and color.",
    url: "/builders",
  },
};

export default function BuildersHub() {
  return (
    <div className="bg-background">
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0">
          <Image
            src="/hero_2.jpg"
            alt="Custom ribbon weaving floor"
            fill
            sizes="100vw"
            className="object-cover opacity-20"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/90 to-background" />
        </div>
        <PageContainer className="relative py-12 sm:py-16 lg:py-24">
          <PageIntro
            className="mb-0"
            eyebrow="Custom weave"
            title="Design your ribbon."
            lead="Precision millimetre editor for stripe systems, or upload artwork for our loom team to match."
          />
        </PageContainer>
      </section>

      <PageContainer className="grid border-b border-border md:grid-cols-2">
        <Link
          href="/builders/design"
          className="group flex min-h-[240px] flex-col justify-between border-b border-border py-10 transition hover:bg-muted/25 md:min-h-[300px] md:border-r md:border-b-0 md:py-12 md:pr-10 lg:py-16 lg:pr-12"
        >
          <div>
            <p className="text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
              01 Visual editor
            </p>
            <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Create custom ribbon
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Configure width, colors, and stripe widths with millimetre
              precision, then submit for production.
            </p>
          </div>
          <span className="mt-10 inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-foreground uppercase">
            Open editor
            <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </Link>

        <Link
          href="/builders/upload"
          className="group flex min-h-[240px] flex-col justify-between py-10 transition hover:bg-muted/25 md:min-h-[300px] md:py-12 md:pl-10 lg:py-16 lg:pl-12"
        >
          <div>
            <p className="text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
              02 Reference match
            </p>
            <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
              Upload reference image
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Already have a photo, scan, or drawing? Send details and we will
              match weave and color.
            </p>
          </div>
          <span className="mt-10 inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.14em] text-foreground uppercase">
            Upload & order
            <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </Link>
      </PageContainer>
    </div>
  );
}

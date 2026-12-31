import Image from "next/image";
import Bespokecard from "../components/BespokeCard";
import {
  PageContainer,
  PageSection,
  PageIntro,
} from "../components/PageContainer";

export const metadata = {
  title: "Bespoke Manufacturing",
  description:
    "In-house Jacquard weaving, medal metalworks, and mil-spec finishing in Gujranwala, with export dispatch to the USA, Europe, and Australia.",
  alternates: {
    canonical: "/manufacturing",
  },
  openGraph: {
    title: "Bespoke Manufacturing | Uniform Textile",
    description:
      "In-house Jacquard weaving, medal metalworks, and mil-spec finishing in Gujranwala, with export dispatch to the USA, Europe, and Australia.",
    url: "/manufacturing",
  },
};

export default function About() {
  return (
    <div className="bg-background">
      <section className="relative min-h-[52svh] overflow-hidden sm:min-h-[64svh] lg:min-h-[80svh]">
        <Image
          src="/bespoke.webp"
          alt="Uniform Textile manufacturing workshop"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/30" />
        <PageContainer className="relative z-10 flex min-h-[52svh] flex-col justify-end pb-10 sm:min-h-[64svh] sm:pb-12 lg:min-h-[80svh] lg:pb-24">
          <p className="font-heading text-xl font-semibold tracking-tight text-white sm:text-3xl">
            Uniform Textile
          </p>
          <h1 className="mt-5 max-w-2xl font-heading text-[2.15rem] font-semibold tracking-tight text-white sm:text-4xl md:text-5xl lg:text-6xl">
            Craft at the loom.
            <span className="mt-2 block text-white/55">Spec to dispatch.</span>
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-white/60">
            In-house from yarn to clasp. Any custom ribbon, mil-spec
            tolerances.
          </p>
        </PageContainer>
      </section>

      <PageSection className="border-b border-border !py-16 lg:!py-20">
        <PageContainer className="grid gap-12 md:grid-cols-2">
          <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
            Gujranwala’s industrial textile legacy. Jacquard weaving,
            metalworks, and color-fast chemistry under one roof.
          </p>
          <div className="grid grid-cols-2 gap-6 sm:gap-8">
            <div>
              <p className="font-heading text-4xl font-semibold text-foreground">
                100%
              </p>
              <p className="mt-2 text-xs tracking-[0.14em] text-muted-foreground uppercase">
                MIL-SPEC weave
              </p>
            </div>
            <div>
              <p className="font-heading text-4xl font-semibold text-foreground">
                40+
              </p>
              <p className="mt-2 text-xs tracking-[0.14em] text-muted-foreground uppercase">
                Countries served
              </p>
            </div>
          </div>
        </PageContainer>
      </PageSection>

      <PageSection>
        <PageContainer>
          <PageIntro
            as="h2"
            eyebrow="Fulfillment"
            title="From CAD to courier"
            lead="Four stages from warp beam to air dispatch."
          />
          <Bespokecard />
        </PageContainer>
      </PageSection>
    </div>
  );
}

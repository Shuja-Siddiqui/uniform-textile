import Link from "next/link";
import { PageContainer } from "./PageContainer";

export default function Fotter() {
  const explore = [
    { name: "Catalog", href: "/" },
    { name: "Ribbon Builder", href: "/builders" },
    { name: "Manufacturing", href: "/manufacturing" },
  ];

  return (
    <footer className="border-t border-border bg-background">
      <PageContainer className="pt-12 pb-8 sm:pt-16 sm:pb-10 lg:pt-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Uniform Textile
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Gujranwala-built military ribbons and medals, with mil-spec weaving
              and dispatch to USA, Europe, and Australia.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:col-span-7 lg:grid-cols-3 lg:gap-8">
            <div>
              <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Explore
              </p>
              <ul className="mt-4 space-y-3">
                {explore.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="text-sm text-foreground transition hover:text-primary"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Headquarters
              </p>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <p>
                  Industry Sector 5, Model Town
                  <br />
                  Gujranwala 52250, Punjab
                </p>
                <p>
                  <a
                    href="tel:+923048846972"
                    className="text-foreground transition hover:text-primary"
                  >
                    +92 304 884 6972
                  </a>
                </p>
                <p>
                  <a
                    href="mailto:info@uniformtextileindustry.com"
                    className="break-all text-foreground transition hover:text-primary"
                  >
                    info@uniformtextileindustry.com
                  </a>
                </p>
              </div>
            </div>

            <div>
              <p className="text-[11px] font-medium tracking-[0.18em] text-muted-foreground uppercase">
                Compliance
              </p>
              <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
                <li>ISO 9001:2015</li>
                <li>ISO 14001</li>
                <li>OEKO-TEX 100</li>
                <li>GOTS processes</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            © 2026 Uniform Textile Industry
          </p>
          <p className="text-xs tracking-[0.14em] text-muted-foreground uppercase">
            Gujranwala · Export mill
          </p>
        </div>
      </PageContainer>
    </footer>
  );
}
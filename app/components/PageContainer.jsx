import {
  PAGE_CONTAINER,
  PAGE_SECTION,
  PAGE_EYEBROW,
  PAGE_TITLE,
  PAGE_LEAD,
} from "../../lib/layout";

/** Standard content width used across the storefront. */
export function PageContainer({ children, className = "" }) {
  return (
    <div className={`${PAGE_CONTAINER} ${className}`.trim()}>{children}</div>
  );
}

/** Standard vertical section padding. */
export function PageSection({ children, className = "", id }) {
  return (
    <section id={id} className={`${PAGE_SECTION} ${className}`.trim()}>
      {children}
    </section>
  );
}

/** Shared section intro: eyebrow + title + optional lead. */
export function PageIntro({
  eyebrow,
  title,
  lead,
  className = "",
  as = "h1",
}) {
  const Heading = as === "h2" ? "h2" : "h1";
  return (
    <div className={`mb-8 max-w-2xl sm:mb-12 lg:mb-14 ${className}`.trim()}>
      {eyebrow ? <p className={PAGE_EYEBROW}>{eyebrow}</p> : null}
      {title ? (
        <Heading className={`${PAGE_TITLE} ${eyebrow ? "mt-3" : ""}`}>
          {title}
        </Heading>
      ) : null}
      {lead ? <p className={PAGE_LEAD}>{lead}</p> : null}
    </div>
  );
}

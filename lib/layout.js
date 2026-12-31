/** Shared storefront layout tokens — keep every page on the same grid. */

export const PAGE_CONTAINER =
  "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export const PAGE_SECTION =
  "bg-background py-12 sm:py-16 lg:py-24";

export const PAGE_SECTION_TIGHT =
  "bg-background py-12 lg:py-16";

export const PAGE_EYEBROW =
  "text-[11px] font-medium tracking-[0.22em] text-muted-foreground uppercase";

export const PAGE_TITLE =
  "font-heading text-[1.75rem] font-semibold tracking-tight text-foreground sm:text-3xl md:text-5xl";

export const PAGE_LEAD =
  "mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg";

/** Catalog and product photos: shorter on phones, taller as the screen grows. */
export const PRODUCT_IMAGE_FRAME =
  "relative w-full overflow-hidden bg-muted aspect-[4/3]";

export const PRODUCT_IMAGE =
  "object-contain";

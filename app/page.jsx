import { Suspense } from "react";
import Catalogslider from "./components/CatalogSlider";
import Productcard from "./components/ProductCard";
import Manufacturingcard from "./components/ManufacturingCard";
import {
  PageContainer,
  PageSection,
  PageIntro,
} from "./components/PageContainer";
import { getProducts } from "../lib/api/products";
import { DEFAULT_DESCRIPTION } from "../lib/site";

export const metadata = {
  title: {
    absolute: "Military Ribbon Catalog | Uniform Textile",
  },
  description: DEFAULT_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Military Ribbon Catalog | Uniform Textile",
    description: DEFAULT_DESCRIPTION,
    url: "/",
  },
};

async function loadCatalogPreview() {
  try {
    return await getProducts({ page: 1, pageSize: 10 });
  } catch (error) {
    console.error("Catalog preview failed:", error);
    return { products: [], totalPages: 1 };
  }
}

async function CatalogPreview() {
  const catalog = await loadCatalogPreview();

  return (
    <Productcard
      initialProducts={catalog.products || []}
      initialTotalPages={catalog.totalPages || 1}
    />
  );
}

export default function Page() {
  return (
    <div className="relative bg-background">
      <Catalogslider />

      <PageSection id="catalog">
        <PageContainer>
          <PageIntro
            as="h2"
            eyebrow="Inventory"
            title="Standards catalog"
            lead="Spec-ready stock from Gujranwala. Every SKU can be customized for command, nation, or ceremony."
          />
          <Suspense
            fallback={
              <p className="py-24 text-center text-sm text-muted-foreground">
                Loading catalog…
              </p>
            }
          >
            <CatalogPreview />
          </Suspense>
        </PageContainer>
      </PageSection>

      <PageSection className="border-t border-border">
        <PageContainer>
          <PageIntro
            as="h2"
            eyebrow="Capability"
            title="Built for solemn awards"
            lead="Precision tooling, mil-spec compliance, worldwide dispatch."
          />
          <Manufacturingcard />
        </PageContainer>
      </PageSection>
    </div>
  );
}

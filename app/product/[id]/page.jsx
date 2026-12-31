import { cache, Suspense } from "react";
import { supabase } from "../../../lib/supabase";
import { DEFAULT_DESCRIPTION, SITE_NAME } from "../../../lib/site";
import { PageContainer } from "../../components/PageContainer";
import ProductDetail from "./ProductDetail";

const getProduct = cache(async (id) => {
  if (!id) return null;

  const { data, error } = await supabase
    .from("productcard")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("Product lookup failed:", error.message);
    return null;
  }

  return data;
});

export async function generateMetadata({ params }) {
  const { id } = await params;
  const product = await getProduct(id);

  if (!product) {
    return {
      title: "Product not found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const description =
    product.discription ||
    `${product.title} from the ${SITE_NAME} catalog. ${DEFAULT_DESCRIPTION}`;
  const path = `/product/${product.id}`;

  return {
    title: product.title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: `${product.title} | ${SITE_NAME}`,
      description,
      url: path,
      images: product.img
        ? [{ url: product.img, alt: product.title }]
        : undefined,
    },
  };
}

async function ProductPageContent({ params }) {
  const { id } = await params;
  const product = await getProduct(id);
  const jsonLd = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.title,
        description: product.discription || undefined,
        sku: product.sku_id || String(product.id),
        image: product.img || undefined,
        brand: {
          "@type": "Brand",
          name: SITE_NAME,
        },
        offers: {
          "@type": "Offer",
          priceCurrency: "USD",
          price: product.price ?? undefined,
          availability: "https://schema.org/InStock",
        },
      }
    : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <ProductDetail productId={Number(id)} initialProduct={product} />
    </>
  );
}

export default function Page({ params }) {
  return (
    <Suspense
      fallback={
        <PageContainer>
          <p className="py-32 text-center text-sm text-muted-foreground">
            Loading product…
          </p>
        </PageContainer>
      }
    >
      <ProductPageContent params={params} />
    </Suspense>
  );
}

"use client";

import Image from "next/image";
import { Search, Plus } from "lucide-react";
import { AccordionDemo } from "./CatalogAccordin";
import { getProducts } from "../../lib/api/products";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useCart } from "../context/Cart";
import { RingLoader } from "react-spinners";
import { useCurrency } from "../context/CurrencyExchanger";
import { Input } from "@/components/ui/input";
import { motion } from "motion/react";
import { fadeUp, staggerContainer } from "../../lib/motion";
import ScrollArea from "./ScrollArea";
import { allProductData } from "../../lib/api/products";
import { PRODUCT_IMAGE, PRODUCT_IMAGE_FRAME } from "../../lib/layout";

export default function Productcard({
  initialProducts = [],
  initialTotalPages = 1,
}) {
  const hasInitialProducts = initialProducts.length > 0;
  const [products, setProducts] = useState(initialProducts);
  const [loading, setLoading] = useState(!hasInitialProducts);
  const [filter_products, setFilter_products] = useState(initialProducts);
  const [searchQuery, setSearchQuery] = useState("");
  const { currency } = useCurrency();
  const { addToCart } = useCart();
  const [paginationProduct, setPagination] = useState(1);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [allProducts, setAllProducts] = useState([])
  const [pageLoading, setPageLoading] = useState(false);
  const hasLoadedRef = useRef(hasInitialProducts);
  const skipInitialFetchRef = useRef(hasInitialProducts);

  async function allProduct() {
    const data = await allProductData()
    setAllProducts(data)
  }
  useEffect(() => { allProduct() }, [])

  function scrollToCatalogTop() {
    const catalog = document.getElementById("catalog");
    if (!catalog) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const header = document.querySelector("header");
    const offset = header ? header.getBoundingClientRect().height : 80;
    const top = catalog.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  function handlePageChange(page) {
    if (page === paginationProduct) {
      return;
    }
    setPagination(page);
    scrollToCatalogTop();
  }

  async function getproductdata() {
    if (hasLoadedRef.current) {
      setPageLoading(true);
    } else {
      setLoading(true);
    }
    try {
      const result = await getProducts( 5,paginationProduct);
      setProducts(result.products);
      setFilter_products(result.products);
      setTotalPages(result.totalPages);
      setSearchQuery("");
    } catch (error) {
      console.error(error);
    } finally {
      hasLoadedRef.current = true;
      setLoading(false);
      setPageLoading(false);
    }
  }

  useEffect(() => {
    if (skipInitialFetchRef.current) {
      skipInitialFetchRef.current = false;
      return;
    }
    getproductdata();
  }, [paginationProduct]);

  async function filterproducts(category) {
    if (category === "all") {
      setFilter_products(allProducts);
      return;
    }
    const q = category.toLowerCase().trim();
    const filtered = allProducts.filter((item) => {
      const cat = String(item.category ?? "").toLowerCase();
      const sub = String(
        item.subCategory ?? item.subcategory ?? item.sub_category ?? ""
      ).toLowerCase();
      return cat === q || sub === q;
    });
    setFilter_products(filtered);
  }

  function handleSearch(e) {
    const query = e.target.value;
    setSearchQuery(query);
    if (!query.trim()) {
      setFilter_products(products);
      return;
    }
    const searched = products.filter(
      (item) =>
        item.title?.toLowerCase().includes(query.toLowerCase()) ||
        item.sku_id?.toLowerCase().includes(query.toLowerCase())
    );
    setFilter_products(searched);
  }

  const pricePrefix =
    currency === "EUR" ? "€" : currency === "AUD" ? "A$" : "$";
  const priceOf = (data) =>
    currency === "EUR"
      ? data.price_eur
      : currency === "AUD"
        ? data.price_aud
        : data.price;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <RingLoader color="var(--primary)" />
      </div>
    );
  }

  if (!products) {
    return <div className="py-10 text-center">Product not found!</div>;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[240px_minmax(0,1fr)]">
      <aside className="order-1 flex flex-col lg:order-1 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:self-start">
        <p className="mb-4 shrink-0 text-[11px] font-medium tracking-[0.22em] text-muted-foreground uppercase">
          Filter
        </p>
        <ScrollArea className="min-h-0 flex-1 border-y border-border py-1 lg:max-h-[calc(100vh-12rem)]">
          <AccordionDemo filterproducts={filterproducts} />
        </ScrollArea>
      </aside>

      <div className={`order-2 min-w-0 lg:order-2 ${pageLoading ? "opacity-60" : ""}`}>
        <div className="mb-10 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">
              {filter_products?.length || 0}
            </span>{" "}
            pieces
          </p>
          <div className="relative w-full sm:max-w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 left-0 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search"
              className="h-9 rounded-none border-0 border-b border-border bg-transparent pl-6 text-sm text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0"
            />
          </div>
        </div>

        {filter_products?.length === 0 ? (
          <div className="py-28 text-center">
            <p className="font-heading text-2xl text-foreground">
              No pieces found
            </p>
          </div>
        ) : (
          <motion.ul
            className="grid list-none grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 sm:gap-y-14 xl:grid-cols-3"
            variants={staggerContainer}
            initial="hidden"
            animate="show"
          >
            {filter_products?.map((data) => (
              <motion.li
                key={data.id}
                variants={fadeUp}
                className="group min-w-0"
              >
                <article className="flex h-full flex-col">
                  <Link
                    href={`/product/${data.id}`}
                    className={`block ${PRODUCT_IMAGE_FRAME}`}
                  >
                    <Image
                      src={data?.img}
                      alt={data.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1280px) 40vw, 25vw"
                      className={`${PRODUCT_IMAGE} transition duration-[800ms] ease-out group-hover:scale-[1.04]`}
                    />
                    <button
                      type="button"
                      aria-label="Add to quote"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addToCart(data);
                      }}
                      className="absolute right-3 bottom-3 flex size-10 cursor-pointer items-center justify-center bg-background text-foreground opacity-100 shadow-md transition duration-300 sm:translate-y-1 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
                    >
                      <Plus className="size-4" strokeWidth={1.5} />
                    </button>
                  </Link>

                  <div className="mt-5 flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                          {data.striping || `SKU ${data.sku_id}`}
                        </p>
                        <Link href={`/product/${data.id}`}>
                          <h3 className="mt-1.5 font-heading text-[1.15rem] leading-[1.3] font-medium text-foreground transition group-hover:opacity-70">
                            {data.title}
                          </h3>
                        </Link>
                      </div>
                      <p className="shrink-0 pt-0.5 text-sm font-medium tabular-nums text-foreground">
                        {pricePrefix}
                        {priceOf(data)}
                      </p>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {data.discription}
                    </p>
                    <p className="mt-auto pt-4 text-[11px] tracking-wide text-muted-foreground">
                      Min. {data.min_order} m
                    </p>
                  </div>
                </article>
              </motion.li>
            ))}
          </motion.ul>
        )}

        {totalPages > 1 && (
          <div className="mt-12 flex flex-wrap items-center justify-center gap-1 border-t border-border pt-8 sm:mt-16">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => handlePageChange(page)}
                className={`min-w-10 cursor-pointer px-3 py-2 text-sm font-medium transition ${paginationProduct === page
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                {String(page).padStart(2, "0")}
                {paginationProduct === page && (
                  <span className="mt-1 block h-px w-full bg-primary" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

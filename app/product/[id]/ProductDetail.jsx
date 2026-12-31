"use client";

import Image from "next/image";
import { allProductData } from "../../../lib/api/products";
import { PageContainer } from "../../components/PageContainer";
import { PRODUCT_IMAGE, PRODUCT_IMAGE_FRAME } from "../../../lib/layout";

import Link from "next/link";
import { ArrowLeft, ShoppingCart, Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart } from "../../context/Cart";
import { RingLoader } from "react-spinners";
import { useCurrency } from "../../context/CurrencyExchanger";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function ProductDetail({ productId, initialProduct = null }) {
  const [count, setCount] = useState(50);
  const [quantityInput, setQuantityInput] = useState("50");
  const [specificproduct, setspecificproduct] = useState(initialProduct);
  const [loading, setLoading] = useState(!initialProduct && Boolean(productId));
  const [filterProduct, setFilterProduct] = useState([]);
  const { currency } = useCurrency();
  const { addToCart } = useCart();
  const [allProducts, setAllProducts] = useState([]);

  useEffect(() => {
    async function allProduct() {
      const data = await allProductData();
      setAllProducts(data);
    }
    allProduct();
  }, []);

  useEffect(() => {
    async function specificproductapi() {
      try {
        const res = await fetch(`/api/productsapi/${productId}`);

        if (!res.ok) {
          throw new Error("Product not found");
        }

        const specificdata = await res.json();
        setspecificproduct(specificdata);
      } catch (error) {
        console.error("Product fetching error:", error);
        setspecificproduct(null);
      } finally {
        setLoading(false);
      }
    }

    if (!productId || initialProduct?.id === productId) {
      return;
    }

    specificproductapi();
  }, [productId, initialProduct]);

  useEffect(() => {
    const productsList = Array.isArray(allProducts)
      ? allProducts
      : allProducts?.products || [];

    if (specificproduct && productsList.length > 0) {
      const filtered = productsList.filter(
        (item) =>
          item.id !== specificproduct.id &&
          item.category?.toLowerCase().trim() ===
            specificproduct.category?.toLowerCase().trim(),
      );
      setFilterProduct(filtered);
    }
  }, [specificproduct, allProducts]);

  const getPrice = (item) => {
    if (!item) return 0;
    if (currency === "EUR") return Number(item.price_eur);
    if (currency === "AUD") return Number(item.price_aud);
    return Number(item.price);
  };

  const calculateTotal = (price, count) => {
    return Number(price) + Number(count);
  };

  const applyQuantity = (next) => {
    const safe = Math.max(0, Number.parseInt(next, 10) || 0);
    setCount(safe);
    setQuantityInput(String(safe));
  };

  const handleQuantityChange = (event) => {
    const raw = event.target.value.replace(/[^\d]/g, "");
    setQuantityInput(raw);
    if (raw === "") {
      return;
    }
    setCount(Number(raw));
  };

  const handleQuantityBlur = () => {
    if (quantityInput === "") {
      applyQuantity(0);
      return;
    }
    applyQuantity(quantityInput);
  };

  const currencyPrefix =
    currency === "USD"
      ? "$"
      : currency === "EUR"
        ? "€"
        : currency === "AUD"
          ? "A$"
          : "$";

  if (loading) {
    return (
      <PageContainer>
        <div className="flex items-center justify-center py-32">
          <RingLoader color="var(--primary)" />
        </div>
      </PageContainer>
    );
  }

  if (!specificproduct) {
    return (
      <PageContainer>
        <div className="py-24 text-center text-xl font-bold">
          Product not found.
        </div>
      </PageContainer>
    );
  }

  const unitPrice = getPrice(specificproduct);

  return (
    <section className="min-h-screen bg-background">
      <PageContainer className="py-10 lg:py-14">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} />
          Catalog
        </Link>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className={PRODUCT_IMAGE_FRAME}>
              <Image
                src={specificproduct.img}
                alt={specificproduct.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className={PRODUCT_IMAGE}
              />
            </div>
            <p className="mt-4 border-l-2 border-primary pl-4 text-sm text-muted-foreground">
              Loom turnaround about{" "}
              <span className="font-semibold text-foreground">10 days</span> after
              invoice approval from our Gujranwala facility.
            </p>
          </div>

          <div className="flex flex-col lg:col-span-5">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">
              {specificproduct.ribbon}
            </p>
            <h1 className="mt-3 font-heading text-[1.75rem] leading-tight font-semibold tracking-tight text-foreground sm:text-4xl">
              {specificproduct.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              {specificproduct.discription}
            </p>

            <div className="mt-8 flex flex-col gap-4 border-y border-border py-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
                  Wholesale base
                </p>
                <p className="mt-1 font-heading text-3xl font-semibold tabular-nums text-foreground">
                  {currencyPrefix}
                  {unitPrice}
                  <span className="ml-1 text-base font-normal text-muted-foreground">
                    /m
                  </span>
                </p>
              </div>
              <div className="text-left text-sm text-muted-foreground sm:text-right">
                <p>Min {specificproduct.min_order} m</p>
                <p className="mt-1">Lead 10 days</p>
              </div>
            </div>

            <div className="mt-8 space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <p className="text-sm font-medium text-foreground">
                  Quote quantity (m)
                </p>
                <div className="flex h-11 items-center border border-border">
                  <button
                    type="button"
                    onClick={() => applyQuantity(count - 1)}
                    disabled={count <= 0}
                    className="flex size-11 cursor-pointer items-center justify-center text-foreground disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="size-4" />
                  </button>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={quantityInput}
                    onChange={handleQuantityChange}
                    onBlur={handleQuantityBlur}
                    aria-label="Quote quantity"
                    className="h-11 w-16 bg-transparent text-center text-sm font-semibold tabular-nums text-foreground outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => applyQuantity(count + 1)}
                    className="flex size-11 cursor-pointer items-center justify-center text-foreground"
                    aria-label="Increase quantity"
                  >
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Unit</span>
                <span className="tabular-nums text-foreground">
                  {currencyPrefix}
                  {unitPrice}.00
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-base font-semibold text-foreground">
                  Estimate
                </span>
                <span className="font-heading text-2xl font-semibold tabular-nums text-foreground">
                  {currencyPrefix}
                  {calculateTotal(
                    currency === "USD"
                      ? specificproduct?.price
                      : currency === "EUR"
                        ? specificproduct?.price_eur
                        : currency === "AUD"
                          ? specificproduct?.price_aud
                          : specificproduct?.price,
                    count,
                  )}
                </span>
              </div>

              <Button
                type="button"
                onClick={() => {
                  const quantity =
                    quantityInput === ""
                      ? 0
                      : Number.parseInt(quantityInput, 10) || 0;

                  if (quantity <= 0) {
                    return;
                  }

                  applyQuantity(quantity);
                  addToCart({
                    ...specificproduct,
                    price: unitPrice,
                    selectedCurrency: currency,
                    quantity,
                  });
                }}
                className="h-12 w-full gap-2 rounded-none text-sm font-semibold tracking-wide uppercase"
              >
                <ShoppingCart className="size-4" />
                Add to quote
              </Button>
            </div>
          </div>
        </div>

        <Separator className="my-16" />

        <div>
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 className="font-heading text-2xl font-semibold text-foreground lg:text-3xl">
              Related
            </h2>
          </div>

          {filterProduct?.length === 0 ? (
            <p className="py-10 text-center text-muted-foreground">
              No related products
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {filterProduct?.map((data) => (
                <article key={data.id} className="group">
                  <Link href={`/product/${data.id}`} className="block">
                    <div className={PRODUCT_IMAGE_FRAME}>
                      <Image
                        src={data?.img}
                        alt={data.title || "Product image"}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className={`${PRODUCT_IMAGE} transition duration-700 group-hover:scale-105`}
                      />
                    </div>
                    <p className="mt-3 text-[10px] tracking-[0.16em] text-muted-foreground uppercase">
                      {data.striping} · SKU {data.sku_id}
                    </p>
                    <h3 className="mt-1 font-heading text-lg text-foreground">
                      {data.title}
                    </h3>
                  </Link>
                  <div className="mt-3 flex items-center justify-between">
                    <p className="text-sm font-semibold">
                      {currencyPrefix}
                      {getPrice(data)}.00
                    </p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addToCart(data);
                      }}
                      className="cursor-pointer text-[11px] font-semibold tracking-[0.14em] uppercase underline-offset-4 hover:underline"
                    >
                      Add
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </PageContainer>
    </section>
  );
}

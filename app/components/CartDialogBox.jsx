"use client";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Create_custom_ribbon_form } from "../../lib/api/custom-ribbon-form";
import Image from "next/image";
import { CreateOrder } from "../../lib/api/orders";
import { useState } from "react";
import { useCart } from "../context/Cart";
import { useCustomizedCart } from "../context/CustomizedRibbon";
import { ShoppingCart, X, Trash2, Minus, Plus } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import { listItem, staggerContainer } from "../../lib/motion";
import {
  buildCatalogOrderWhatsAppMessage,
  buildCustomOrderWhatsAppMessage,
  openWhatsApp,
  reserveWhatsAppWindow,
} from "../../lib/whatsapp";


const fieldClass =
  "h-10 w-full border border-border bg-background px-3 text-sm text-foreground outline-none transition focus:border-primary";
const labelClass =
  "text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase";

function stripeFlexPercent(stripe, ribbonWidth) {
  const stripeWidth = parseFloat(stripe?.width);
  const totalWidth = parseFloat(ribbonWidth);

  if (Number.isFinite(stripeWidth) && Number.isFinite(totalWidth) && totalWidth > 0) {
    return Math.max(0, (stripeWidth / totalWidth) * 100);
  }

  return Number.isFinite(stripeWidth) ? Math.max(0, stripeWidth) : 0;
}

export function AlertDialogDemo({ variant, order }) {
  const { cart, deleteCart, updateCartQuantity, clearCart } = useCart();
  const {
    Customizedcart,
    deleteCustomizedCart,
    clearCustomizedCart,
    updateCustomizedCartQuantity,
  } = useCustomizedCart();
  const [form, setForm] = useState({
    Full_Name: "",
    Email: "",
    Phone_number: "",
    Command: "",
    address: "",
    DeliveryRequest: "",
  });
  const dataId = Customizedcart.map((data) => data.id);

  const [customizedForm, setCustomizedForm] = useState({
    Full_Name: "",
    Email: "",
    Phone_number: "",
    Command: "",
    address: "",
    DeliveryRequest: "",
  });

  const [loading, setLoading] = useState(false);
  const [customCartOpen, setCustomCartOpen] = useState(false);
  const [savingRibbon, setSavingRibbon] = useState(false);

  const getQuantity = (item) => Number(item?.quantity) || 0;

  const increment = (item) => {
    updateCartQuantity(item.id, getQuantity(item) + 50);
  };

  const updateQuantity = (item, change) => {
    updateCustomizedCartQuantity(
      item.id,
      Math.max(0, getQuantity(item) + change),
    );
  };

  const decrement = (item) => {
    updateCartQuantity(item.id, Math.max(0, getQuantity(item) - 50));
  };

  const totalPrice = cart.reduce((total, item) => {
    return total + Number(item.price) * getQuantity(item);
  }, 0);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  function handleCustomized(e) {
    const { name, value } = e.target;
    setCustomizedForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleCustomizedRibbon(e) {
    e.preventDefault();

    if (Customizedcart.length === 0) {
      toast.error("Add a custom ribbon before submitting.");
      return;
    }

    if (Customizedcart.some((item) => getQuantity(item) <= 0)) {
      toast.error("Set a quantity greater than 0 for each custom ribbon.");
      return;
    }

    if (loading) return;

    const customer = { ...customizedForm };
    const items = Customizedcart.map((item) => ({
      ...item,
      quantity: getQuantity(item),
    }));
    const reservedWhatsApp = reserveWhatsAppWindow();

    try {
      setLoading(true);

      const data = await Create_custom_ribbon_form(
        customer.Full_Name,
        customer.Email,
        customer.Phone_number,
        customer.Command,
        customer.address,
        customer.DeliveryRequest,
        dataId,
        items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
        })),
      );
      openWhatsApp(
        buildCustomOrderWhatsAppMessage({
          customer,
          items,
          order: data,
        }),
        reservedWhatsApp,
      );

      setCustomizedForm({
        Full_Name: "",
        Email: "",
        Phone_number: "",
        Command: "",
        address: "",
        DeliveryRequest: "",
      });

      clearCustomizedCart();
      toast.success("Custom ribbon order saved. Opening WhatsApp…");
    } catch (error) {
      reservedWhatsApp?.close?.();
      console.error("Custom order error:", error);
      toast.error(error.message || "Custom ribbon order failed.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    if (cart.some((item) => getQuantity(item) <= 0)) {
      alert("Set a quantity greater than 0 for each product.");
      return;
    }

    if (loading) return;

    const customer = { ...form };
    const items = cart.map((item) => ({
      id: item.id,
      title: item.title,
      quantity: getQuantity(item),
    }));
    const reservedWhatsApp = reserveWhatsAppWindow();

    try {
      setLoading(true);

      const result = await CreateOrder({
        Full_Name: customer.Full_Name,
        Email: customer.Email,
        Phone_number: customer.Phone_number,
        Command: customer.Command,
        address: customer.address,
        DeliveryRequest: customer.DeliveryRequest,
        products: items,
      });

      openWhatsApp(
        buildCatalogOrderWhatsAppMessage({
          customer,
          items,
          order: result,
        }),
        reservedWhatsApp,
      );

      clearCart();
      setForm({
        Full_Name: "",
        Email: "",
        Phone_number: "",
        Command: "",
        address: "",
        DeliveryRequest: "",
      });
      toast.success("Order saved. Opening WhatsApp…");
    } catch (error) {
      reservedWhatsApp?.close?.();
      console.error("Order error:", error);
      alert(error.message || "Something went wrong!");
    } finally {
      setLoading(false);

    }
  }

  if (variant === "nav_var") {
    return (
      <AlertDialog>
        <AlertDialogTrigger
          type="button"
          aria-label="Open Cart"
          className="relative inline-flex size-10 cursor-pointer items-center justify-center bg-transparent p-0 text-muted-foreground transition hover:text-foreground"
        >
          <ShoppingCart className="size-4" strokeWidth={1.5} />
          <AnimatePresence>
            {cart.length > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className="absolute -top-2 -right-2.5 min-w-4 px-1 text-center text-[10px] font-semibold tabular-nums text-primary"
              >
                {cart.length}
              </motion.span>
            )}
          </AnimatePresence>
        </AlertDialogTrigger>

        <AlertDialogContent className="flex max-h-[90vh] w-[95vw] max-w-4xl flex-col gap-0 overflow-hidden border border-border p-0 shadow-2xl">
          <div className="flex shrink-0 items-center justify-between border-b border-border bg-card px-5 py-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
                Quote sheet
              </p>
              <h2 className="font-heading text-xl font-semibold text-foreground">
                Wholesale quote
                <span className="ml-2 text-muted-foreground">
                  ({cart.length})
                </span>
              </h2>
            </div>
            <AlertDialogCancel className="m-0 size-9 cursor-pointer border border-border bg-transparent p-0 text-muted-foreground hover:border-foreground hover:text-foreground">
              <X className="size-4" />
            </AlertDialogCancel>
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto bg-background lg:flex-row">
            <div className="flex-1 border-b border-border p-5 lg:border-r lg:border-b-0">
              {cart.length > 0 ? (
                <>
                  <motion.div
                    className="flex flex-col gap-3"
                    variants={staggerContainer}
                    initial="hidden"
                    animate="show"
                  >
                    {cart.map((item) => {
                      const quantity = getQuantity(item);

                      const subtotal = Number(item.price) * Number(quantity);


                      return (
                        <motion.div
                          key={item.id}
                          variants={listItem}
                          className="flex flex-col gap-3 border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                        >
                          <div className="flex min-w-0 flex-1 gap-3">
                            <div className="relative size-16 shrink-0 overflow-hidden bg-muted sm:size-20">
                              <Image
                                src={item.img}
                                alt={item.title}
                                fill
                                className="object-contain"
                              />
                            </div>
                            <div className="min-w-0">
                              <h3 className="truncate font-heading text-base font-medium text-foreground">
                                {item.title}
                              </h3>
                              <p className="mt-0.5 text-xs text-muted-foreground">
                                ${Number(item.price).toFixed(2)} / meter
                              </p>
                              <div className="mt-2 flex h-8 w-36 items-center border border-border">
                                <button
                                  type="button"
                                  onClick={() => decrement(item)}
                                  disabled={quantity <= 0}
                                  className="flex size-8 cursor-pointer items-center justify-center disabled:opacity-40"
                                >
                                  <Minus className="size-3.5" />
                                </button>
                                <span className="flex-1 text-center text-xs font-semibold tabular-nums">
                                  {quantity} m
                                </span>
                                <button
                                  type="button"
                                  onClick={() => increment(item)}
                                  className="flex size-8 cursor-pointer items-center justify-center"
                                >
                                  <Plus className="size-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-2">
                            <p className="text-sm font-semibold tabular-nums text-foreground">
                              ${subtotal.toFixed(2)}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                deleteCart(item.id);
                              }}
                              className="cursor-pointer text-muted-foreground transition hover:text-destructive"
                              aria-label={`Remove ${item.title}`}
                            >
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </motion.div>

                  <div className="mt-5 flex flex-col gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      Estimate Quantity Sub Total
                    </p>
                    <h3 className="font-heading text-2xl font-semibold text-foreground">
                      ${totalPrice.toFixed(2)}
                    </h3>
                  </div>
                </>
              ) : (
                <div className="flex min-h-[240px] flex-col items-center justify-center p-8 text-center">
                  <ShoppingCart className="mb-3 size-10 text-muted-foreground/50" />
                  <p className="font-heading text-lg text-foreground">
                    Quote sheet empty
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Add catalog pieces to build a wholesale estimate.
                  </p>
                </div>
              )}
            </div>

            <div className="w-full shrink-0 bg-muted/40 p-5 sm:p-6 lg:w-[380px]">
              <h3 className="font-heading text-lg font-semibold text-foreground">
                Invoice details
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Name, email, and phone are required. Other details are optional.
                Submitting saves the order and opens WhatsApp with the details.
              </p>

              <form className="mt-5 flex flex-col gap-3.5" onSubmit={handleSubmit}>
                <div className="space-y-1">
                  <label htmlFor="fullName" className={labelClass}>
                    Full name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    name="Full_Name"
                    value={form.Full_Name}
                    onChange={handleChange}
                    placeholder="e.g. Waleed Siddiqui"
                    className={fieldClass}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    name="Email"
                    value={form.Email}
                    onChange={handleChange}
                    placeholder="e.g. Waleed@gmail.com"
                    className={fieldClass}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="phone" className={labelClass}>
                    Phone
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    name="Phone_number"
                    value={form.Phone_number}
                    onChange={handleChange}
                    placeholder="e.g. +1 202 555 0147"
                    className={fieldClass}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="legion" className={labelClass}>
                    Command / Legion
                    <span className="ml-1 font-normal normal-case tracking-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="legion"
                    type="text"
                    name="Command"
                    value={form.Command}
                    onChange={handleChange}
                    placeholder="e.g. British Royal Veterans Legion"
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="address" className={labelClass}>
                    Address
                    <span className="ml-1 font-normal normal-case tracking-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="address"
                    type="text"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="e.g. Lahore Cantt, E456"
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="packaging" className={labelClass}>
                    Delivery notes
                    <span className="ml-1 font-normal normal-case tracking-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="packaging"
                    type="text"
                    name="DeliveryRequest"
                    value={form.DeliveryRequest}
                    onChange={handleChange}
                    placeholder="e.g. Dispatch within time."
                    className={fieldClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || cart.length === 0}
                  className="mt-2 h-11 w-full cursor-pointer bg-primary text-sm font-semibold tracking-wide text-primary-foreground uppercase transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Submitting…" : "Submit quote"}
                </button>
              </form>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  if (variant === "customizedRibbon") {
    async function handleOrderNow() {
      if (savingRibbon) return;

      setSavingRibbon(true);
      try {
        const saved = await order?.();
        if (saved !== false) {
          setCustomCartOpen(true);
        }
      } finally {
        setSavingRibbon(false);
      }
    }

    return (
      <AlertDialog open={customCartOpen} onOpenChange={setCustomCartOpen}>
        <button
          type="button"
          onClick={handleOrderNow}
          disabled={savingRibbon}
          aria-label="Open Cart"
          className="inline-flex shrink-0 cursor-pointer items-center gap-2 bg-primary px-3 py-2.5 text-[11px] font-semibold tracking-wide text-primary-foreground uppercase transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70 sm:px-6 sm:py-3.5 sm:text-sm"
        >
          <ShoppingCart className="size-4" />
          {savingRibbon ? "Saving…" : "Order now"}
          {Customizedcart.length > 0 && (
            <span className="ml-1 tabular-nums">
              ({Customizedcart.length})
            </span>
          )}
        </button>

        <AlertDialogContent className="flex max-h-[90vh] w-[95vw] max-w-4xl flex-col gap-0 overflow-hidden border border-border p-0 shadow-2xl">
          <div className="flex shrink-0 items-center justify-between border-b border-border bg-card px-5 py-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
                Custom weave
              </p>
              <h2 className="font-heading text-xl font-semibold text-foreground">
                Customized ribbon
                <span className="ml-2 text-muted-foreground">
                  ({Customizedcart.length})
                </span>
              </h2>
            </div>
            <AlertDialogCancel className="m-0 size-9 cursor-pointer border border-border bg-transparent p-0 text-muted-foreground hover:border-foreground hover:text-foreground">
              <X className="size-4" />
            </AlertDialogCancel>
          </div>

          <div className="flex flex-1 flex-col overflow-y-auto bg-background lg:flex-row">
            <div className="flex-1 border-b border-border p-5 lg:border-r lg:border-b-0">
              {Customizedcart.length > 0 ? (
                <motion.div
                  className="flex flex-col gap-3"
                  variants={staggerContainer}
                  initial="hidden"
                  animate="show"
                >
                  {Customizedcart.map((item) => {
                    const ribbonQuantity = getQuantity(item);

                    return (
                      <motion.div
                        key={item.id}
                        variants={listItem}
                        className="flex flex-col gap-3 border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <div className="flex h-16 w-12 shrink-0 overflow-hidden border border-border">
                            {item?.stripes?.map((stripe, stripeIndex) => {
                              const numericWidth = stripeFlexPercent(stripe, item.width);
                              return (
                                <span
                                  key={stripe.id || `${item.id}-${stripeIndex}`}
                                  className="h-full min-w-0"
                                  style={{
                                    backgroundColor: stripe.color,
                                    flex: `0 0 ${numericWidth}%`,
                                  }}
                                />
                              );
                            })}
                          </div>
                          <div className="min-w-0">
                            <h3 className="font-heading text-base font-medium text-foreground">
                              {item?.type_ribbon}
                            </h3>
                            <p className="mt-0.5 text-xs text-muted-foreground">
                              {item?.width} / {item?.ribbon_length} ·{" "}
                              {item?.country} · {item?.stripes?.length} stripes
                            </p>
                            <div className="mt-2 flex h-8 w-32 items-center border border-border">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item, -1)}
                                disabled={ribbonQuantity <= 0}
                                className="flex size-8 cursor-pointer items-center justify-center disabled:opacity-40"
                              >
                                <Minus className="size-3.5" />
                              </button>
                              <span className="flex-1 text-center text-xs font-semibold tabular-nums">
                                {ribbonQuantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item, 1)}
                                className="flex size-8 cursor-pointer items-center justify-center"
                              >
                                <Plus className="size-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            deleteCustomizedCart(item.id);
                          }}
                          className="cursor-pointer text-muted-foreground transition hover:text-destructive"
                          aria-label="Remove ribbon"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                <div className="flex min-h-[240px] flex-col items-center justify-center p-8 text-center">
                  <ShoppingCart className="mb-3 size-10 text-muted-foreground/50" />
                  <p className="font-heading text-lg text-foreground">
                    No custom ribbons yet
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Design a ribbon, then order from the studio.
                  </p>
                </div>
              )}
            </div>

            <div className="w-full shrink-0 bg-muted/40 p-5 sm:p-6 lg:w-[380px]">
              <h3 className="font-heading text-lg font-semibold text-foreground">
                Invoice details
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Name, email, and phone are required. Other details are optional.
                Submitting saves the order and opens WhatsApp with the details.
              </p>

              <form
                onSubmit={handleCustomizedRibbon}
                className="mt-5 flex flex-col gap-3.5"
              >
                <div className="space-y-1">
                  <label htmlFor="custom-fullName" className={labelClass}>
                    Full name
                  </label>
                  <input
                    id="custom-fullName"
                    type="text"
                    name="Full_Name"
                    value={customizedForm.Full_Name}
                    onChange={handleCustomized}
                    placeholder="e.g. Waleed Siddiqui"
                    className={fieldClass}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="custom-email" className={labelClass}>
                    Email
                  </label>
                  <input
                    id="custom-email"
                    type="email"
                    name="Email"
                    value={customizedForm.Email}
                    onChange={handleCustomized}
                    placeholder="e.g. Waleed@gmail.com"
                    className={fieldClass}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="custom-phone" className={labelClass}>
                    Phone
                  </label>
                  <input
                    id="custom-phone"
                    type="tel"
                    name="Phone_number"
                    value={customizedForm.Phone_number}
                    onChange={handleCustomized}
                    placeholder="e.g. +1 202 555 0147"
                    className={fieldClass}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="custom-legion" className={labelClass}>
                    Command / Legion
                    <span className="ml-1 font-normal normal-case tracking-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="custom-legion"
                    type="text"
                    name="Command"
                    value={customizedForm.Command}
                    onChange={handleCustomized}
                    placeholder="e.g. British Royal Veterans Legion"
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="custom-address" className={labelClass}>
                    Address
                    <span className="ml-1 font-normal normal-case tracking-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="custom-address"
                    type="text"
                    name="address"
                    value={customizedForm.address}
                    onChange={handleCustomized}
                    placeholder="e.g. Lahore Cantt, E456"
                    className={fieldClass}
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="custom-packaging" className={labelClass}>
                    Delivery notes
                    <span className="ml-1 font-normal normal-case tracking-normal text-muted-foreground">
                      (optional)
                    </span>
                  </label>
                  <input
                    id="custom-packaging"
                    type="text"
                    name="DeliveryRequest"
                    value={customizedForm.DeliveryRequest}
                    onChange={handleCustomized}
                    placeholder="e.g. Dispatch within time."
                    className={fieldClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || Customizedcart.length === 0}
                  className="mt-2 h-11 w-full cursor-pointer bg-primary text-sm font-semibold tracking-wide text-primary-foreground uppercase transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "Submitting…" : "Submit customized quote"}
                </button>
              </form>
            </div>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return null;
}

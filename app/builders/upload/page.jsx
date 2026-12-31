"use client";

import { supabase } from "../../../lib/supabase";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ImageDown, Upload } from "lucide-react";
import Image from "next/image";
import { Create_refrence_image_order } from "../../../lib/api/reference-image";
import { toast } from "sonner";
import {
  buildReferenceOrderWhatsAppMessage,
  openWhatsApp,
  reserveWhatsAppWindow,
} from "../../../lib/whatsapp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PageContainer, PageIntro } from "../../components/PageContainer";

export default function Page() {
  const [form, setform] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    adress: "",
    quantity: "",
    specification: "",
    organization: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  function handleImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  async function UploadImage() {
    if (!imageFile) return null;
    const fileName = `${Date.now()}-${imageFile.name.replace(/[^a-zA-Z0-9.-]/g, "_")}`;
    const { data, error } = await supabase.storage
      .from("product-images")
      .upload(fileName, imageFile);
    if (error) {
      console.error("Supabase image upload error:", error);
      throw error;
    }
    const { data: urlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(data.path);
    return urlData.publicUrl;
  }

  function handleInputValue(e) {
    const { name, value } = e.target;
    setform((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function reference_image_order(e) {
    e.preventDefault();
    if (!imageFile) {
      alert("Please select a product image");
      return;
    }
    const customer = { ...form };
    const reservedWhatsApp = reserveWhatsAppWindow();

    try {
      const imageUrl = await UploadImage();
      const saved = await Create_refrence_image_order(
        customer.full_name,
        customer.email,
        customer.phone_number,
        customer.adress,
        customer.quantity,
        customer.specification,
        imageUrl,
        customer.organization,
      );
      openWhatsApp(
        buildReferenceOrderWhatsAppMessage({
          customer: { ...customer, img: imageUrl },
          order: saved,
        }),
        reservedWhatsApp,
      );
      toast.success("Reference image order saved. Opening WhatsApp…");
    } catch (error) {
      reservedWhatsApp?.close?.();
      toast.error(error.message || "Reference image order failed.");
      return;
    }
    setform({
      full_name: "",
      email: "",
      phone_number: "",
      adress: "",
      quantity: "",
      specification: "",
      organization: "",
    });
    setImageFile(null);
  }

  return (
    <div className="bg-background">
      <PageContainer className="border-b border-border py-10 lg:py-14">
        <Link
          href="/builders"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" strokeWidth={1.5} />
          Builders
        </Link>
        <PageIntro
          className="mb-0 mt-8"
          eyebrow="Reference match"
          title="Upload artwork."
          lead="Send a photo, scan, or drawing. Include width, length, material, and compliance notes so the loom team can quote accurately."
        />
      </PageContainer>

      <PageContainer className="grid gap-12 py-12 lg:grid-cols-12 lg:gap-16 lg:py-16">
        <div className="lg:col-span-5">
          <label
            htmlFor="product-images"
            className="flex min-h-64 cursor-pointer flex-col items-center justify-center border border-dashed border-border bg-muted/30 px-4 py-10 text-center transition hover:border-primary"
          >
            {imageFile && previewUrl ? (
              <Image
                src={previewUrl}
                alt="Product preview"
                width={220}
                height={160}
                unoptimized={previewUrl.startsWith("blob:")}
                className="h-32 w-auto max-w-full object-contain sm:h-40"
              />
            ) : (
              <>
                <Upload className="mb-3 size-7 text-primary" strokeWidth={1.5} />
                <p className="text-sm font-medium text-foreground">
                  Drop reference image
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  PNG, JPG up to studio resolution
                </p>
              </>
            )}
            <input
              id="product-images"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImage}
            />
          </label>
        </div>

        <form
          onSubmit={reference_image_order}
          className="space-y-6 lg:col-span-7"
        >
          <div>
            <h2 className="font-heading text-xl font-semibold text-foreground">
              Business & order details
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Required for production quoting.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Full name
              </label>
              <Input
                name="full_name"
                value={form.full_name}
                onChange={handleInputValue}
                placeholder="e.g Waleed Siddiqui"
                className="h-11 rounded-none"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Email
              </label>
              <Input
                type="email"
                name="email"
                value={form.email}
                onChange={handleInputValue}
                placeholder="e.g Waleed@gmail.com"
                className="h-11 rounded-none"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Organization / Legion
            </label>
            <Input
              name="organization"
              value={form.organization}
              onChange={handleInputValue}
              placeholder="e.g British Royal Veterans Legion"
              className="h-11 rounded-none"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Phone
              </label>
              <Input
                type="tel"
                name="phone_number"
                value={form.phone_number}
                onChange={handleInputValue}
                placeholder="e.g +1202 555 0147"
                className="h-11 rounded-none"
                required
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                Address
              </label>
              <Input
                name="adress"
                value={form.adress}
                onChange={handleInputValue}
                placeholder="e.g Lahore Cantt, E456"
                className="h-11 rounded-none"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5 sm:max-w-xs">
            <label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Estimate quantity
            </label>
            <Input
              type="number"
              name="quantity"
              value={form.quantity}
              onChange={handleInputValue}
              min="1"
              placeholder="1"
              className="h-11 rounded-none"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
              Specifications
            </label>
            <Textarea
              name="specification"
              value={form.specification}
              onChange={handleInputValue}
              placeholder="Ribbon width, length, material, delivery deadline, compliance standard..."
              className="min-h-28 rounded-none"
              required
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" className="w-full rounded-none sm:w-auto">
              Cancel
            </Button>
            <Button
              type="submit"
              className="w-full rounded-none px-8 tracking-wide uppercase sm:w-auto"
            >
              <ImageDown className="size-4" />
              Submit order
            </Button>
          </div>
        </form>
      </PageContainer>
    </div>
  );
}

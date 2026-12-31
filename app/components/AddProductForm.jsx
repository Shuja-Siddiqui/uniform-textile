
"use client";

import { useState, useEffect } from "react";
import { Upload } from "lucide-react";
import Image from "next/image";
import { createProduct } from "../../lib/api/products";
import { editProduct } from "../../lib/api/products";
import { adminRequest } from "../../lib/admin-request";
import { getCategory } from "../../lib/api/categories";
import { getSubCategory } from "../../lib/api/subcategories";
import { toast } from "sonner"
const initialForm = {
  title: "",
  skuCode: "",
  category: "",
  subCategory: "",
  unit: "",
  priceUSD: "",
  priceEUR: "",
  priceAUD: "",
  wholesaleMin: "",
  leadTime: "",
  description: "",
  feature: "",
};

export default function AddProductForm({
  close,
  variant,
  product,
  productUpdate
}) {

  const [form, setForm] = useState(initialForm);

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  useEffect(() => {
    if (variant === "edit" && product) {
      setForm({
        title: product.title,
        skuCode: product.sku_id,
        category: product.category,
        subCategory: product.subCategory,
        unit: product.unit,
        priceUSD: product.price,
        priceEUR: product.price_eur,
        priceAUD: product.price_aud,
        wholesaleMin: product.min_order,
        leadTime: product.lead_time,
        description: product.discription,
        feature: product.striping,
      });

      setPreviewUrl(product.img);
      setImageFile(null);
    }
  }, [variant, product])

  useEffect(() => {
    async function loadCatalogOptions() {
      try {
        const [categoryRows, subcategoryRows] = await Promise.all([
          getCategory(),
          getSubCategory(),
        ]);
        setCategories(Array.isArray(categoryRows) ? categoryRows : []);
        setSubcategories(Array.isArray(subcategoryRows) ? subcategoryRows : []);
      } catch (error) {
        console.error("Failed to load categories:", error);
        setCategories([]);
        setSubcategories([]);
      }
    }

    loadCatalogOptions();
  }, []);





  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "category" ? { subCategory: "" } : {}),
    }));
  }

  const selectedCategory = categories.find(
    (item) => item.title === form.category,
  );
  const availableSubcategories = subcategories.filter((item) => {
    if (!form.category) return false;
    if (selectedCategory && item.category_id === selectedCategory.id) return true;
    return (
      String(item.parentcategory ?? "").toLowerCase() ===
      form.category.toLowerCase()
    );
  });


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

    const formData = new FormData();
    formData.append("file", imageFile);

    const result = await adminRequest("/api/admin/uploads", {
      method: "POST",
      body: formData,
    });

    return result.url;
  }


  function resetForm() {
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setForm(initialForm);
    setImageFile(null);
    setPreviewUrl(null);
  }


  async function HandleCreateProducts(e) {
    e.preventDefault();

    try {
      setLoading(true);

      if (!form.category) {
        alert("Please select a category");
        return;
      }

      if (!imageFile) {
        alert("Please select a product image");
        return;
      }

      const imageUrl = await UploadImage();

      const data = await createProduct(
        form.title,
        form.skuCode,
        form.category,
        form.subCategory,
        form.unit,
        form.priceUSD,
        form.priceEUR,
        form.priceAUD,
        form.wholesaleMin,
        form.leadTime,
        form.description,
        form.feature,
        imageUrl,

      );

      if (data) {
        await productUpdate?.()
        resetForm();
        close();
        toast.success("Product Add successfully")
      }
    } catch (error) {
      console.error("Create product error:", error);
      alert("Failed to create product");
    } finally {

      setLoading(false);
    }
  }

  async function updateProduct(e) {
    e.preventDefault();



    try {
      setLoading(true);

      if (!form.category) {
        alert("Please select a category");
        return;
      }

      let imageUrl = product.img;
      let id = product.id


      if (imageFile) {
        imageUrl = await UploadImage();
      }



      const result = await editProduct(
        product.id,
        form.title,
        form.skuCode,
        form.category,
        form.subCategory,
        form.unit,
        form.priceUSD,
        form.wholesaleMin,
        form.leadTime,
        form.description,
        form.feature,
        imageUrl,
        form.priceEUR,
        form.priceAUD,
      );

      if (result) {
        await productUpdate?.();
        alert("Product updated successfully!");
        resetForm();
        close();
      }
    } catch (error) {
      console.error("Update product error:", error);
      alert("Failed to update product");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    if (variant === "edit") {
      updateProduct(e);
    } else {
      HandleCreateProducts(e);
    }
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border mb-5 w-full bg-muted shadow-sm">

      <div className="px-4 py-5 sm:px-6">

        <h1 className="text-foreground font-bold text-base mb-6">
          {variant === "edit"
            ? "Edit Product"
            : "Add New Military Award Product"}
        </h1>

        <form
          className="flex flex-col gap-4"
          onSubmit={handleSubmit}
        >



          <div className="flex flex-wrap gap-3">

            <div className="flex flex-col gap-1">
              <label htmlFor="awardName" className="text-muted-foreground">
                Award Name
              </label>

              <input
                id="awardName"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                placeholder="e.g Legion Honor Gold Medal"
                className="px-2 py-2 border border-border bg-card w-full max-w-full sm:w-95 rounded-md"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="skuCode" className="text-muted-foreground">
                Unique SKU Code
              </label>

              <input
                id="skuCode"
                type="text"
                name="skuCode"
                value={form.skuCode}
                onChange={handleChange}
                placeholder="e.g MED-LHG"
                className="px-2 py-2 border bg-card border-border w-full max-w-full sm:w-95 rounded-md"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="category" className="text-muted-foreground">
                Category
              </label>

              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                className="px-2 py-2 border border-border text-muted-foreground bg-card w-full max-w-full sm:w-95 rounded-md"
              >
                <option value="">Select Category</option>
                {form.category &&
                !categories.some((item) => item.title === form.category) ? (
                  <option value={form.category}>{form.category}</option>
                ) : null}
                {categories.map((item) => (
                  <option key={item.id} value={item.title}>
                    {item.title}
                  </option>
                ))}
              </select>
              {categories.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Create a category in the Categories tab first.
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="subCategory" className="text-muted-foreground">
                Subcategory (optional)
              </label>

              <select
                id="subCategory"
                name="subCategory"
                value={form.subCategory}
                onChange={handleChange}
                disabled={!form.category}
                className="px-2 py-2 border border-border text-muted-foreground bg-card w-full max-w-full sm:w-95 rounded-md"
              >
                <option value="">Select Subcategory</option>
                {availableSubcategories.map((item) => (
                  <option key={item.id} value={item.title}>
                    {item.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="unit" className="text-muted-foreground">
                Unit of measure
              </label>

              <select
                id="unit"
                name="unit"
                value={form.unit}
                onChange={handleChange}
                className="px-2 py-2 border border-border text-muted-foreground bg-card w-full max-w-full sm:w-95 rounded-md"
              >
                <option value="">Select Unit</option>
                <option value="Meter">Meter</option>
                <option value="Roll 50m">Roll 50m</option>
                <option value="Roll 100m">Roll 100m</option>
                <option value="Per Piece">Per Piece</option>
                <option value="Per pair">Per Pair</option>
              </select>
            </div>

          </div>


          <div className="flex flex-wrap gap-3">

            <div className="flex flex-col gap-1">
              <label htmlFor="priceUSD" className="text-muted-foreground">
                Price USD ($)
              </label>

              <input
                id="priceUSD"
                type="number"
                step="0.01"
                name="priceUSD"
                value={form.priceUSD}
                onChange={handleChange}
                placeholder="e.g 15"
                className="px-2 py-2 border bg-card border-border w-full max-w-full sm:w-95 rounded-md"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="priceEUR" className="text-muted-foreground">
                Price EUR
              </label>

              <input
                id="priceEUR"
                type="number"
                step="0.01"
                name="priceEUR"
                value={form.priceEUR}
                onChange={handleChange}
                placeholder="e.g 13.8"
                className="px-2 py-2 border bg-card border-border w-full max-w-full sm:w-95 rounded-md"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="priceAUD" className="text-muted-foreground">
                Price AUD (A$)
              </label>

              <input
                id="priceAUD"
                type="number"
                step="0.01"
                name="priceAUD"
                value={form.priceAUD}
                onChange={handleChange}
                placeholder="e.g 22"
                className="px-2 py-2 border bg-card border-border w-full max-w-full sm:w-95 rounded-md"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="wholesaleMin" className="text-muted-foreground">
                Wholesale Min MOQ
              </label>

              <input
                id="wholesaleMin"
                type="number"
                name="wholesaleMin"
                value={form.wholesaleMin}
                onChange={handleChange}
                placeholder="e.g 50"
                className="px-2 py-2 border bg-card border-border w-full max-w-full sm:w-95 rounded-md"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="leadTime" className="text-muted-foreground">
                Production Lead Time (Days)
              </label>

              <input
                id="leadTime"
                type="number"
                name="leadTime"
                value={form.leadTime}
                onChange={handleChange}
                placeholder="e.g 10"
                className="px-2 py-2 border bg-card border-border w-full max-w-full sm:w-95 rounded-md"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label htmlFor="description" className="text-muted-foreground">
                Production Description
              </label>

              <input
                id="description"
                type="text"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Short summary of fabric weave/plating standards..."
                className="px-2 py-2 border bg-card border-border w-full max-w-full sm:w-95 rounded-md"
              />
            </div>

          </div>


          <div className="flex flex-wrap gap-3">

            <div className="flex flex-col gap-1">
              <label htmlFor="feature" className="text-muted-foreground">
                Product Feature
              </label>

              <textarea
                name="feature"
                id="feature"
                value={form.feature}
                onChange={handleChange}
                placeholder="NATO certified material filament weave"
                className="px-2 py-2 border bg-card border-border h-20 w-full max-w-full rounded-md"
              />

              <p className="text-muted-foreground mt-2 ml-2 text-[12px]">
                Enter one specification per line.
              </p>
            </div>

          </div>


          <div className="flex flex-wrap gap-3">

            <div className="flex flex-col gap-1 w-full max-w-full">

              <label htmlFor="product-images" className="text-muted-foreground">
                Product Image
              </label>

              <label
                htmlFor="product-images"
                className="flex items-center justify-center gap-2 px-2 py-4 border-2 border-dashed border-border hover:border-brand-accent bg-card rounded-md text-center text-foreground cursor-pointer transition-colors"
              >
                <Upload className="w-4 h-4 text-brand-accent" />

                <span>
                  {imageFile ? imageFile.name : "Upload image"}
                </span>

                <input
                  id="product-images"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleImage}
                />
              </label>

              {previewUrl && (
                <div className="mt-3">
                  <Image
                    src={previewUrl}
                    alt="Product preview"
                    width={120}
                    height={120}
                    unoptimized={previewUrl.startsWith("blob:")}
                    className="h-28 w-28 object-cover rounded-md border"
                  />
                </div>
              )}

              <p className="text-muted-foreground mt-2 ml-2 text-xs">
                Maximum image size 5 MB.
                {variant === "edit" && " Leave unchanged to keep the current image."}
              </p>

            </div>

          </div>


          <div className="flex justify-between mx-3">

            <button
              type="button"
              onClick={close}
              disabled={loading}
              className="px-3 cursor-pointer py-2 border border-border rounded-md text-foreground text-center"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 border bg-primary text-white border-border rounded-md text-center cursor-pointer disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : variant === "edit"
                  ? "Save Product Changes"
                  : "Publish Product Stock Info"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

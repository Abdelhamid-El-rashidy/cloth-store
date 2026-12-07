"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/components/i18n/i18n-provider";

export type ProductFormInitial = {
  id: string;
  name: string;
  slug: string;
  description: string;
  details: string[];
  price: number;
  compareAtPrice: number | null;
  sku: string;
  stock: number;
  sizes: string[];
  colors: { name: string; hex: string }[];
  images: string[];
  categoryId: string;
  featured: boolean;
  active: boolean;
};

export function ProductForm({
  categories,
  initial
}: {
  categories: { id: string; name: string }[];
  initial?: ProductFormInitial;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const isEdit = Boolean(initial);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const fd = new FormData(event.currentTarget);
    const price = Math.round(Number.parseFloat(String(fd.get("price"))) * 100);
    const compareRaw = String(fd.get("compareAtPrice") ?? "").trim();
    const compareAtPrice = compareRaw ? Math.round(Number.parseFloat(compareRaw) * 100) : null;

    const colors = String(fd.get("colors") ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, hex] = line.split(":");
        return { name: (name ?? "").trim(), hex: (hex ?? "").trim() };
      })
      .filter((color) => color.name && color.hex);

    const payload = {
      name: String(fd.get("name") ?? ""),
      slug: String(fd.get("slug") ?? ""),
      description: String(fd.get("description") ?? ""),
      details: String(fd.get("details") ?? "")
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      price,
      compareAtPrice,
      sku: String(fd.get("sku") ?? ""),
      stock: Number.parseInt(String(fd.get("stock") ?? "0"), 10) || 0,
      sizes: String(fd.get("sizes") ?? "")
        .split(/[,\n]/)
        .map((size) => size.trim())
        .filter(Boolean),
      colors,
      images: String(fd.get("images") ?? "")
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean),
      categoryId: String(fd.get("categoryId") ?? ""),
      featured: fd.get("featured") === "on",
      active: fd.get("active") === "on"
    };

    try {
      const res = await fetch(
        isEdit ? `/api/admin/products/${initial!.id}` : "/api/admin/products",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        }
      );
      const result = await res.json();
      if (!res.ok) {
        setError(result.error ?? t("admin.couldNotSaveProduct"));
        return;
      }
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError(t("admin.networkTryAgain"));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-ink-100 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">{t("admin.basicDetails")}</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label" htmlFor="name">
                {t("admin.productName")}
              </label>
              <input
                id="name"
                name="name"
                required
                defaultValue={initial?.name}
                className="input"
                placeholder={t("admin.productNamePlaceholder")}
              />
            </div>
            <div>
              <label className="label" htmlFor="slug">
                {t("admin.slugOptional")}
              </label>
              <input
                id="slug"
                name="slug"
                defaultValue={initial?.slug}
                className="input"
                placeholder={t("admin.slugPlaceholder")}
              />
              <p className="mt-1 text-xs text-ink-400">{t("admin.slugHint")}</p>
            </div>
            <div>
              <label className="label" htmlFor="description">
                {t("admin.description")}
              </label>
              <textarea
                id="description"
                name="description"
                required
                defaultValue={initial?.description}
                className="input min-h-[120px] resize-y"
              />
            </div>
            <div>
              <label className="label" htmlFor="details">
                {t("admin.detailsCare")}
              </label>
              <textarea
                id="details"
                name="details"
                defaultValue={initial?.details.join("\n")}
                className="input min-h-[110px] resize-y"
                placeholder={t("admin.detailsPlaceholder")}
              />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ink-100 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">{t("admin.media")}</h2>
          <div className="mt-4">
            <label className="label" htmlFor="images">
              {t("admin.imageUrls")}
            </label>
            <textarea
              id="images"
              name="images"
              required
              defaultValue={initial?.images.join("\n")}
              className="input min-h-[100px] resize-y font-mono text-xs"
              placeholder={t("admin.imageUrlsPlaceholder")}
            />
            <p className="mt-1 text-xs text-ink-400">{t("admin.imageUrlsHint")}</p>
          </div>
        </section>

        <section className="rounded-2xl border border-ink-100 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">{t("admin.variants")}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="sizes">
                {t("admin.sizes")}
              </label>
              <input
                id="sizes"
                name="sizes"
                defaultValue={initial?.sizes.join(", ")}
                className="input"
                placeholder={t("admin.sizesPlaceholder")}
              />
            </div>
            <div>
              <label className="label" htmlFor="colors">
                {t("admin.colors")}
              </label>
              <textarea
                id="colors"
                name="colors"
                defaultValue={initial?.colors.map((c) => `${c.name}:${c.hex}`).join("\n")}
                className="input min-h-[80px] resize-y font-mono text-xs"
                placeholder={t("admin.colorsPlaceholder")}
              />
            </div>
          </div>
        </section>
      </div>

      <div className="space-y-5">
        <section className="rounded-2xl border border-ink-100 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">{t("admin.pricingStock")}</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="label" htmlFor="price">
                {t("admin.priceEgp")}
              </label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={initial ? (initial.price / 100).toFixed(2) : ""}
                className="input"
                placeholder="799"
              />
            </div>
            <div>
              <label className="label" htmlFor="compareAtPrice">
                {t("admin.compareAtPrice")}
              </label>
              <input
                id="compareAtPrice"
                name="compareAtPrice"
                type="number"
                min="0"
                step="0.01"
                defaultValue={
                  initial?.compareAtPrice ? (initial.compareAtPrice / 100).toFixed(2) : ""
                }
                className="input"
                placeholder="999"
              />
            </div>
            <div>
              <label className="label" htmlFor="sku">
                {t("admin.sku")}
              </label>
              <input
                id="sku"
                name="sku"
                required
                defaultValue={initial?.sku}
                className="input font-mono text-xs"
                placeholder="TEE-ORG-001"
              />
            </div>
            <div>
              <label className="label" htmlFor="stock">
                {t("admin.stock")}
              </label>
              <input
                id="stock"
                name="stock"
                type="number"
                min="0"
                required
                defaultValue={initial?.stock ?? 0}
                className="input"
              />
            </div>
            <div>
              <label className="label" htmlFor="categoryId">
                {t("admin.category")}
              </label>
              <select
                id="categoryId"
                name="categoryId"
                required
                defaultValue={initial?.categoryId}
                className="input"
              >
                <option value="">{t("admin.selectCategory")}</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ink-100 bg-white p-5">
          <h2 className="font-display text-lg font-semibold">{t("admin.visibility")}</h2>
          <div className="mt-4 space-y-3 text-sm">
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                name="active"
                defaultChecked={initial?.active ?? true}
                className="h-4 w-4 rounded border-ink-300"
              />
              {t("admin.activeVisible")}
            </label>
            <label className="flex items-center gap-2.5">
              <input
                type="checkbox"
                name="featured"
                defaultChecked={initial?.featured ?? false}
                className="h-4 w-4 rounded border-ink-300"
              />
              {t("admin.featuredHomepage")}
            </label>
          </div>
        </section>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

        <div className="flex flex-col gap-2">
          <button type="submit" className="btn-primary w-full" disabled={pending}>
            {pending
              ? t("common.saving")
              : isEdit
                ? t("admin.saveChanges")
                : t("admin.createProduct")}
          </button>
          <Link href="/admin/products" className="btn-secondary w-full">
            {t("common.cancel")}
          </Link>
        </div>
      </div>
    </form>
  );
}

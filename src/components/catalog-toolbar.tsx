"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { SORT_OPTIONS } from "@/lib/constants";
import type { MessageKey } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";
import { localizeCategoryName } from "@/lib/i18n/catalog-ar";

type CategoryOption = { name: string; slug: string };

const sortKeys: Record<string, MessageKey> = {
  newest: "products.newest",
  "price-asc": "products.priceAsc",
  "price-desc": "products.priceDesc",
  name: "products.nameAsc"
};

export function CatalogToolbar({
  categories,
  total,
  currentQuery,
  currentCategory,
  currentSort
}: {
  categories: CategoryOption[];
  total: number;
  currentQuery: string;
  currentCategory: string;
  currentSort: string;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(currentQuery);
  const { locale, t } = useI18n();

  function buildUrl(next: Partial<Record<"q" | "category" | "sort", string | null>>) {
    const state = {
      q: currentQuery,
      category: currentCategory,
      sort: currentSort,
      ...next
    };
    const params = new URLSearchParams();
    if (state.q) params.set("q", state.q);
    if (state.category) params.set("category", state.category);
    if (state.sort && state.sort !== "newest") params.set("sort", state.sort);
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            router.push(buildUrl({ q: query.trim() || null }));
          }}
          className="relative w-full sm:max-w-sm"
        >
          <Search
            size={17}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("products.searchPlaceholder")}
            className="input ps-10"
            aria-label={t("products.searchPlaceholder")}
          />
        </form>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-ink-400 sm:inline">
            {t("common.items", { count: total })}
          </span>
          <select
            value={currentSort}
            onChange={(e) => router.push(buildUrl({ sort: e.target.value }))}
            className="input w-auto py-2 pe-8 text-sm"
            aria-label={t("products.sortBy")}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(sortKeys[option.value] ?? "products.newest")}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => router.push(buildUrl({ category: null }))}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 text-sm transition",
            !currentCategory
              ? "border-ink-900 bg-ink-900 text-white"
              : "border-ink-200 bg-white text-ink-600 hover:border-ink-900"
          )}
        >
          {t("products.all")}
        </button>
        {categories.map((category) => (
          <button
            key={category.slug}
            type="button"
            onClick={() => router.push(buildUrl({ category: category.slug }))}
            className={cn(
              "shrink-0 rounded-full border px-4 py-2 text-sm transition",
              currentCategory === category.slug
                ? "border-ink-900 bg-ink-900 text-white"
                : "border-ink-200 bg-white text-ink-600 hover:border-ink-900"
            )}
          >
            {localizeCategoryName(category.slug, category.name, locale)}
          </button>
        ))}
      </div>
    </div>
  );
}

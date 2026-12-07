"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { DeleteButton } from "./delete-button";
import { useI18n } from "@/components/i18n/i18n-provider";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  productCount: number;
};

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const { t } = useI18n();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          description: data.get("description"),
          image: data.get("image")
        })
      });
      const result = await res.json();
      if (!res.ok) {
        setError(result.error ?? t("admin.couldNotCreateCategory"));
        return;
      }
      form.reset();
      router.refresh();
    } catch {
      setError(t("admin.networkTryAgain"));
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex items-center gap-4 rounded-2xl border border-ink-100 bg-white p-4"
          >
            <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-ink-100">
              {category.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{category.name}</p>
              <p className="truncate text-xs text-ink-400">
                {t("admin.slugProducts", {
                  slug: category.slug,
                  count: category.productCount
                })}
              </p>
            </div>
            <DeleteButton
              endpoint={`/api/admin/categories/${category.id}`}
              label={t("admin.delete")}
              confirmText={t("admin.deleteCategoryConfirm", { name: category.name })}
            />
          </div>
        ))}
        {categories.length === 0 && (
          <p className="rounded-2xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
            {t("admin.noCategories")}
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="h-fit rounded-2xl border border-ink-100 bg-white p-5"
      >
        <h2 className="font-display text-lg font-semibold">{t("admin.addCategory")}</h2>
        <div className="mt-4 space-y-3">
          <div>
            <label className="label" htmlFor="name">
              {t("admin.name")}
            </label>
            <input
              id="name"
              name="name"
              required
              className="input"
              placeholder={t("admin.namePlaceholder")}
            />
          </div>
          <div>
            <label className="label" htmlFor="description">
              {t("admin.description")}
            </label>
            <textarea
              id="description"
              name="description"
              className="input min-h-[70px] resize-y"
              placeholder={t("admin.descriptionPlaceholder")}
            />
          </div>
          <div>
            <label className="label" htmlFor="image">
              {t("admin.imageUrl")}
            </label>
            <input id="image" name="image" className="input" placeholder="https://…" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={pending}>
            <Plus size={16} /> {pending ? t("admin.adding") : t("admin.addCategory")}
          </button>
        </div>
      </form>
    </div>
  );
}

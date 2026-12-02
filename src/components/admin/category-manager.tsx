"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { DeleteButton } from "./delete-button";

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
        setError(result.error ?? "Could not create category.");
        return;
      }
      form.reset();
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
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
                /{category.slug} · {category.productCount} product
                {category.productCount !== 1 ? "s" : ""}
              </p>
            </div>
            <DeleteButton
              endpoint={`/api/admin/categories/${category.id}`}
              label="Delete"
              confirmText={`Delete the "${category.name}" category?`}
            />
          </div>
        ))}
        {categories.length === 0 && (
          <p className="rounded-2xl border border-dashed border-ink-200 p-8 text-center text-sm text-ink-500">
            No categories yet. Add your first one.
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="h-fit rounded-2xl border border-ink-100 bg-white p-5"
      >
        <h2 className="font-display text-lg font-semibold">Add category</h2>
        <div className="mt-4 space-y-3">
          <div>
            <label className="label" htmlFor="name">
              Name
            </label>
            <input id="name" name="name" required className="input" placeholder="Knitwear" />
          </div>
          <div>
            <label className="label" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              className="input min-h-[70px] resize-y"
              placeholder="Soft layers for cooler days."
            />
          </div>
          <div>
            <label className="label" htmlFor="image">
              Image URL
            </label>
            <input id="image" name="image" className="input" placeholder="https://…" />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={pending}>
            <Plus size={16} /> {pending ? "Adding…" : "Add category"}
          </button>
        </div>
      </form>
    </div>
  );
}

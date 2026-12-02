"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/i18n/i18n-provider";

type GalleryImage = { id: string; url: string; alt: string | null };

export function ProductGallery({ images, name }: { images: GalleryImage[]; name: string }) {
  const { t } = useI18n();
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  if (!images.length) {
    return <div className="aspect-[4/5] rounded-2xl bg-ink-100" />;
  }

  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row">
      {images.length > 1 && (
        <div className="flex gap-3 sm:w-20 sm:flex-col">
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActive(index)}
              className={cn(
                "aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg border bg-ink-100 transition sm:w-full",
                index === active ? "border-ink-900" : "border-transparent hover:border-ink-300"
              )}
              aria-label={t("product.viewImage", { index: String(index + 1) })}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.url}
                alt={name}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <div className="flex-1 overflow-hidden rounded-2xl bg-ink-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.url}
          alt={name}
          className="aspect-[4/5] h-full w-full object-cover"
        />
      </div>
    </div>
  );
}

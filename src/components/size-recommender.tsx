"use client";

import { useMemo, useState } from "react";
import { Ruler } from "lucide-react";
import { useI18n } from "@/components/i18n/i18n-provider";
import { cn } from "@/lib/utils";
import type { SizeGuideRow } from "@/lib/utils";

type Fit = "slim" | "regular" | "oversized";
type CategoryKind = "tops" | "bottoms";

const TOPS = new Set(["tops", "sweatshirts", "outerwear", "dresses"]);
const BOTTOMS = new Set(["bottoms", "pants"]);

function kindForCategory(slug?: string): CategoryKind {
  if (!slug) return "tops";
  if (BOTTOMS.has(slug)) return "bottoms";
  if (TOPS.has(slug)) return "tops";
  return "tops";
}

function isNumericSizes(sizes: string[]) {
  return sizes.length > 0 && sizes.every((v) => /^\d{2,3}$/.test(v));
}

function sizeIndex(size: string) {
  const order = ["XXS", "XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL"];
  const i = order.indexOf(size.toUpperCase());
  return i === -1 ? 99 : i;
}

function pickClosest(target: string, available: string[]) {
  if (available.length === 0) return target;
  if (available.includes(target)) return target;
  if (isNumericSizes(available) && /^\d+$/.test(target)) {
    const t = Number(target);
    return [...available].sort((a, b) => Math.abs(Number(a) - t) - Math.abs(Number(b) - t))[0];
  }
  const t = sizeIndex(target);
  const sorted = [...available].sort((a, b) => Math.abs(sizeIndex(a) - t) - Math.abs(sizeIndex(b) - t));
  return sorted[0];
}

function recommend(heightCm: number, weightKg: number, fit: Fit, kind: CategoryKind, numeric: boolean) {
  if (numeric) {
    // waist-inch estimate for pants
    let waist = 32;
    if (weightKg < 55) waist = 28;
    else if (weightKg < 62) waist = 30;
    else if (weightKg < 70) waist = 32;
    else if (weightKg < 78) waist = 34;
    else if (weightKg < 88) waist = 36;
    else if (weightKg < 98) waist = 38;
    else waist = 40;
    if (heightCm >= 185 && weightKg < 80) waist -= 2;
    if (fit === "slim") waist -= 2;
    if (fit === "oversized") waist += 2;
    return String(Math.max(26, waist));
  }

  let size = "M";
  if (kind === "bottoms") {
    if (heightCm < 165) size = weightKg < 55 ? "S" : weightKg < 68 ? "M" : weightKg < 82 ? "L" : "XL";
    else if (heightCm < 175) size = weightKg < 60 ? "S" : weightKg < 74 ? "M" : weightKg < 88 ? "L" : "XL";
    else if (heightCm < 185) size = weightKg < 68 ? "S" : weightKg < 82 ? "M" : weightKg < 96 ? "L" : "XL";
    else size = weightKg < 75 ? "M" : weightKg < 90 ? "L" : "XL";
  } else {
    if (heightCm < 165) size = weightKg < 52 ? "XS" : weightKg < 62 ? "S" : weightKg < 74 ? "M" : weightKg < 86 ? "L" : "XL";
    else if (heightCm < 175) size = weightKg < 58 ? "S" : weightKg < 70 ? "M" : weightKg < 84 ? "L" : "XL";
    else if (heightCm < 185) size = weightKg < 65 ? "S" : weightKg < 78 ? "M" : weightKg < 92 ? "L" : "XL";
    else size = weightKg < 72 ? "M" : weightKg < 88 ? "L" : "XL";
  }

  const order = ["XS", "S", "M", "L", "XL", "XXL"];
  let idx = order.indexOf(size);
  if (idx === -1) idx = 2;
  if (fit === "slim") idx = Math.max(0, idx - 1);
  if (fit === "oversized") idx = Math.min(order.length - 1, idx + 1);
  return order[idx];
}

const charts: Record<CategoryKind, { size: string; chest?: string; waist?: string; hips?: string; length?: string }[]> = {
  tops: [
    { size: "XS", chest: "84-88", length: "64" },
    { size: "S", chest: "88-94", length: "67" },
    { size: "M", chest: "94-100", length: "70" },
    { size: "L", chest: "100-108", length: "73" },
    { size: "XL", chest: "108-116", length: "76" }
  ],
  bottoms: [
    { size: "S", waist: "70-76", hips: "90-96", length: "100" },
    { size: "M", waist: "76-84", hips: "96-104", length: "102" },
    { size: "L", waist: "84-94", hips: "104-112", length: "104" },
    { size: "XL", waist: "94-104", hips: "112-120", length: "106" }
  ]
};

export function SizeRecommender({
  categorySlug,
  availableSizes,
  onSelectSize,
  sizeGuide
}: {
  categorySlug?: string;
  availableSizes: string[];
  onSelectSize?: (size: string) => void;
  sizeGuide?: SizeGuideRow[];
}) {
  const { locale } = useI18n();
  const ar = locale === "ar";
  const [open, setOpen] = useState(false);
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [fit, setFit] = useState<Fit>("regular");
  const kind = kindForCategory(categorySlug);
  const numeric = isNumericSizes(availableSizes);

  const productRows = useMemo(() => (sizeGuide ?? []).filter((r) => r && r.size), [sizeGuide]);

  const result = useMemo(() => {
    const h = Number(height);
    const w = Number(weight);
    if (!h || !w || h < 100 || h > 230 || w < 20 || w > 250) return null;

    // Prefer per-product guide from admin when available
    if (productRows.length > 0) {
      const match = productRows.find((r) => {
        const hOk = (r.heightMin == null || h >= r.heightMin) && (r.heightMax == null || h <= r.heightMax);
        const wOk = (r.weightMin == null || w >= r.weightMin) && (r.weightMax == null || w <= r.weightMax);
        return hOk && wOk;
      });
      const base = match?.size ?? recommend(h, w, fit, kind, numeric);
      const suggested = pickClosest(base, availableSizes.length ? availableSizes : productRows.map((r) => r.size));
      return { suggested, source: match ? "product" : "fallback" as const };
    }

    const raw = recommend(h, w, fit, kind, numeric);
    const suggested = pickClosest(raw, availableSizes);
    return { suggested, source: "fallback" as const };
  }, [height, weight, fit, kind, numeric, availableSizes, productRows]);

  const copy = {
    title: ar ? "اعرف مقاسك" : "Find your size",
    height: ar ? "الطول (سم)" : "Height (cm)",
    weight: ar ? "الوزن (كجم)" : "Weight (kg)",
    fit: ar ? "المقاس المفضل" : "Preferred fit",
    slim: ar ? "ضيّق" : "Slim",
    regular: ar ? "عادي" : "Regular",
    oversized: ar ? "واسع" : "Oversized",
    suggest: ar ? "المقاس المقترح" : "Suggested size",
    note: ar
      ? "توصية تقديرية حسب الطول والوزن. للمقاس الأدق قارن بقياساتك."
      : "Estimate based on height and weight. For best accuracy, compare with measurements.",
    noteProduct: ar
      ? "توصية بناءً على دليل المقاسات الخاص بهذا المنتج."
      : "Recommendation based on this product's size guide.",
    apply: ar ? "اختَر هذا المقاس" : "Use this size",
    chart: ar ? "دليل المقاسات (سم)" : "Size guide (cm)",
    size: ar ? "المقاس" : "Size",
    chest: ar ? "الصدر" : "Chest",
    waist: ar ? "الخصر" : "Waist",
    hips: ar ? "الأرداف" : "Hips",
    length: ar ? "الطول" : "Length",
    close: ar ? "إغلاق" : "Close"
  };

  return (
    <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 text-start text-sm font-medium text-ink-800"
      >
        <Ruler size={16} className="text-clay-600" />
        <span>{copy.title}</span>
        <span className="ms-auto text-xs text-ink-400">{open ? copy.close : "+"}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs text-ink-500">{copy.height}</span>
              <input
                type="number"
                min={130}
                max={220}
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                placeholder="170"
                className="input"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs text-ink-500">{copy.weight}</span>
              <input
                type="number"
                min={35}
                max={180}
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="70"
                className="input"
              />
            </label>
          </div>

          <div>
            <span className="mb-1.5 block text-xs text-ink-500">{copy.fit}</span>
            <div className="flex flex-wrap gap-2">
              {(["slim", "regular", "oversized"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFit(f)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs transition",
                    fit === f
                      ? "border-ink-900 bg-ink-900 text-[#F9ECE5]"
                      : "border-ink-200 bg-white text-ink-600 hover:border-ink-400"
                  )}
                >
                  {copy[f]}
                </button>
              ))}
            </div>
          </div>

          {result && (
            <div className="rounded-lg border border-ink-200 bg-white p-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-ink-500">{copy.suggest}</p>
                  <p className="mt-1 font-display text-2xl font-semibold text-ink-900">{result.suggested}</p>
                </div>
                {onSelectSize && (
                  <button
                    type="button"
                    onClick={() => onSelectSize(result.suggested)}
                    className="rounded-full bg-ink-900 px-4 py-2 text-xs font-medium text-[#F9ECE5] hover:bg-ink-700"
                  >
                    {copy.apply}
                  </button>
                )}
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-ink-400">{result.source === "product" ? copy.noteProduct : copy.note}</p>
            </div>
          )}

          <div>
            <p className="mb-2 text-xs font-medium text-ink-600">{copy.chart}</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[11px] text-ink-600">
                <thead>
                  <tr className="border-b border-ink-100 text-ink-400">
                    <th className="py-1.5 pe-3 font-medium">{copy.size}</th>
                    {productRows.length > 0 ? (
                      <>
                        <th className="py-1.5 pe-3 font-medium">{copy.height}</th>
                        <th className="py-1.5 font-medium">{copy.weight}</th>
                      </>
                    ) : kind === "bottoms" ? (
                      <>
                        <th className="py-1.5 pe-3 font-medium">{copy.waist}</th>
                        <th className="py-1.5 pe-3 font-medium">{copy.hips}</th>
                        <th className="py-1.5 font-medium">{copy.length}</th>
                      </>
                    ) : (
                      <>
                        <th className="py-1.5 pe-3 font-medium">{copy.chest}</th>
                        <th className="py-1.5 font-medium">{copy.length}</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {productRows.length > 0
                    ? productRows.map((row) => (
                        <tr key={row.size} className="border-b border-ink-50">
                          <td className="py-1.5 pe-3 font-medium text-ink-800">{row.size}</td>
                          <td className="py-1.5 pe-3">{[row.heightMin, row.heightMax].filter((v) => v != null).join("-") || "-"}</td>
                          <td className="py-1.5">{[row.weightMin, row.weightMax].filter((v) => v != null).join("-") || "-"}</td>
                        </tr>
                      ))
                    : kind === "bottoms" && numeric
                      ? availableSizes.map((sv) => (
                          <tr key={sv} className="border-b border-ink-50">
                            <td className="py-1.5 pe-3 font-medium text-ink-800">{sv}</td>
                            <td className="py-1.5 pe-3">{String(Math.round(Number(sv) * 2.54))}</td>
                            <td className="py-1.5 pe-3">-</td>
                            <td className="py-1.5">-</td>
                          </tr>
                        ))
                      : charts[kind].map((row) => (
                          <tr key={row.size} className="border-b border-ink-50">
                            <td className="py-1.5 pe-3 font-medium text-ink-800">{row.size}</td>
                            {kind === "bottoms" ? (
                              <>
                                <td className="py-1.5 pe-3">{row.waist}</td>
                                <td className="py-1.5 pe-3">{row.hips}</td>
                                <td className="py-1.5">{row.length}</td>
                              </>
                            ) : (
                              <>
                                <td className="py-1.5 pe-3">{row.chest}</td>
                                <td className="py-1.5">{row.length}</td>
                              </>
                            )}
                          </tr>
                        ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export type ColorOption = { name: string; hex: string };

export type SizeGuideRow = {
  size: string;
  heightMin?: number | null;
  heightMax?: number | null;
  weightMin?: number | null;
  weightMax?: number | null;
  note?: string;
};

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function parseStringArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function parseColors(value: string | null | undefined): ColorOption[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((c) => c && typeof c.name === "string" && typeof c.hex === "string")
      .map((c) => ({ name: c.name as string, hex: c.hex as string }));
  } catch {
    return [];
  }
}

export function parseSizeGuide(value: string | null | undefined): SizeGuideRow[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r) => r && typeof r.size === "string" && r.size.trim())
      .map((r) => ({
        size: String(r.size),
        heightMin: typeof r.heightMin === "number" ? r.heightMin : r.heightMin ? Number(r.heightMin) : null,
        heightMax: typeof r.heightMax === "number" ? r.heightMax : r.heightMax ? Number(r.heightMax) : null,
        weightMin: typeof r.weightMin === "number" ? r.weightMin : r.weightMin ? Number(r.weightMin) : null,
        weightMax: typeof r.weightMax === "number" ? r.weightMax : r.weightMax ? Number(r.weightMax) : null,
        note: typeof r.note === "string" ? r.note : ""
      }));
  } catch {
    return [];
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateOrderNumber(): string {
  const stamp = Date.now().toString(36).toUpperCase().slice(-6);
  const rand = Math.random().toString(36).toUpperCase().slice(2, 6);
  return `VCL-${stamp}${rand}`;
}

export function formatDate(date: Date | string, locale = "en-US"): string {
  return new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : locale, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(date));
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}

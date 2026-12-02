import type { Locale } from "./config";

type ArabicCategory = { name: string; description: string };
type ArabicProduct = { name: string; description: string; details: string[] };

export const arabicCategories: Record<string, ArabicCategory> = {
  tops: { name: "قطع علوية", description: "أساسيات يومية من القطن العضوي والكتان المسامي." },
  outerwear: { name: "معاطف وجاكيتات", description: "طبقات مصممة لتدوم عبر كل المواسم." },
  bottoms: { name: "بناطيل وتنانير", description: "دنيم وبناطيل مفصلة وتنانير مريحة." },
  dresses: { name: "فساتين", description: "قصات انسيابية للنهار والليل." },
  footwear: { name: "أحذية", description: "أساسيات جلدية مصممة للمشي." },
  accessories: { name: "إكسسوارات", description: "أكمل إطلالتك بتفاصيل مدروسة." }
};

export const arabicProducts: Record<string, ArabicProduct> = {
  "essential-organic-cotton-tee": {
    name: "تيشيرت قطني عضوي أساسي",
    description:
      "التيشيرت الذي ستصل إليه كل يوم. مصنوع من قطن عضوي ثقيل معتمد من GOTS برقبة نظيفة تحافظ على شكلها غسلة بعد غسلة.",
    details: ["قطن عضوي 220 غرام", "قصة مريحة للجنسين", "مسبق الانكماش ومصبغ بالقطعة", "غسيل آلي بماء بارد"]
  },
  "relaxed-linen-shirt": {
    name: "قميص كتان مريح",
    description:
      "قطعة أساسية للطقس الدافئ منسوجة من كتان أوروبي. مسامي طبيعياً بملمس ناعم يتحسن مع كل ارتداء.",
    details: ["كتان أوروبي 100%", "ياقة كاجوال مريحة", "أزرار كوروزو", "صناعة البرتغال"]
  },
  "ribbed-knit-long-sleeve": {
    name: "بلوزة تريكو مضلعة بأكمام طويلة",
    description:
      "طبقة ضيقة تشبه البشرة الثانية من تريكو مضلع ناعم. القطعة الأساسية التي تعمل وحدها أو تحت قميص خارجي.",
    details: ["مزيج قطن بيما", "تضليع 2×2 ناعم", "قصة قصيرة قليلاً", "غسيل آلي لطيف"]
  },
  "classic-oxford-shirt": {
    name: "قميص أوكسفورد كلاسيكي",
    description:
      "أوكسفورد يومي بياقة ناعمة بأزرار وقصة مفصلة ومريحة. مصنوع من قطن طويل التيلة لملامح أنيقة.",
    details: ["قطن طويل التيلة 100%", "ياقة بأزرار", "جيب صدر واحد", "غسيل آلي بماء دافئ"]
  },
  "wool-blend-overcoat": {
    name: "معطف صوف مخلوط",
    description:
      "معطف مفصل بوجه مزدوج من مزيج صوف معاد تدويره. أكتاف حادة وإغلاق خفي وجيوب عميقة — مصمم ليدوم عقوداً.",
    details: ["70% صوف معاد تدويره، 30% بولي أميد", "بناء بوجه مزدوج", "أزرار قرنية", "تنظيف جاف فقط"]
  },
  "cropped-denim-jacket": {
    name: "جاكيت دنيم قصير",
    description:
      "لمسة عصرية على جاكيت التراك، بقصة أقصر قليلاً وأكتاف مربعة. دنيم سيلفدج صلب يتحسن بشكل جميل مع الوقت.",
    details: ["دنيم سيلفدج صلب 13 أونصة", "قصة قصيرة مربعة", "مسامير نحاسية", "غسيل بارد من الداخل للخارج"]
  },
  "quilted-puffer-vest": {
    name: "فيست مبطّن بالماس",
    description:
      "طبقة خفيفة محشوة بريش معاد تدويره. التبطين الماسي يحبس الدفء دون ثقل — مثالي للطقس الانتقالي.",
    details: ["حشوة ريش معاد تدويره", "خارجي مبطن بالماس", "سحاب أمامي باتجاهين", "قابل للطي في الجيب"]
  },
  "belted-trench-coat": {
    name: "معطف ترنش بحزام",
    description:
      "ترنش خالد من قماش جبردين قطني مقاوم للماء. حزام قابل للتعديل وستارة عاصفة وطول سخي لمظهر أنيق.",
    details: ["جبردين قطني مقاوم للماء", "حزام قابل للتعديل", "ستارة عاصفة وأكتاف", "يفضل التنظيف الجاف"]
  },
  "straight-leg-selvedge-jeans": {
    name: "جينز سيلفدج بقصة مستقيمة",
    description:
      "دنيم سيلفدج ياباني بقصة مستقيمة كلاسيكية وخصر متوسط. صلب في البداية ثم يتشكل على جسمك مع الوقت.",
    details: ["دنيم سيلفدج ياباني 13.5 أونصة", "قصة مستقيمة بخصر متوسط", "مسامير مخفية", "اغسله نادراً"]
  },
  "tailored-wide-leg-trousers": {
    name: "بنطال واسع مفصّل",
    description: "بنطال واسع انسيابي بخصر عالٍ وكسرة مكوية. مصنوع من قماش بدلة صوف مخلوط يتحرك معك.",
    details: ["قماش بدلة صوف مخلوط", "خصر عالٍ مع كسرة", "جيوب جانبية", "تنظيف جاف فقط"]
  },
  "pleated-midi-skirt": {
    name: "تنورة ميدي مضلعة",
    description:
      "تنورة ميدي بتضليع سكينيّ وحركة رائعة. الخصر المطاطي يمنحها الراحة بينما تحافظ التضليعات على أناقتها.",
    details: ["كريب بوليستر معاد تدويره", "خصر مطاطي", "طول ميدي", "غسيل آلي بماء بارد"]
  },
  "relaxed-chino-shorts": {
    name: "شورت تشينو مريح",
    description:
      "شورت تشينو بطول 7 بوصات من تويل قطني مفروش. مصبوغ بالقطعة للحصول على لون ناعم ومريح من اليوم الأول.",
    details: ["تويل قطني مفروش", "طول داخلي 7 بوصات", "مصبغ بالقطعة", "غسيل آلي بماء دافئ"]
  },
  "silk-slip-dress": {
    name: "فستان سليب من الحرير",
    description:
      "فستان سليب بقصة منحرفة من حرير 100% لامع. حمالات قابلة للتعديل وانسيابية تجعله مناسباً للعشاء أو فوقه تريكو.",
    details: ["حرير توت 100%", "قصة منحرفة", "حمالات قابلة للتعديل", "تنظيف جاف فقط"]
  },
  "tiered-cotton-sundress": {
    name: "فستان صيفي قطني بطبقات",
    description: "فستان صيفي منعش بطبقات من بوبلين قطني أنيق. مع جيوب، لأن الصيف يجب أن يكون سهلاً.",
    details: ["بوبلين قطني 100%", "تنورة بطبقات مع جيوب", "صدر مبطن", "غسيل آلي بماء بارد"]
  },
  "wrap-midi-dress": {
    name: "فستان ميدي ملفوف",
    description:
      "قصة ملفوفة تبرز القوام من كريب فيسكوز انسيابي. خصر برباط يتكيف معك، وطول ميدي يناسب كل العام.",
    details: ["فيسكوز LENZING™ ECOVERO™", "رباط خصر قابل للتعديل", "طول ميدي", "غسيل آلي بماء بارد"]
  },
  "leather-court-sneakers": {
    name: "سنيكرز كورت جلدية",
    description:
      "سنيكرز كورت بسيط من جلد كامل الحبة بنعل مطاطي معاد تدويره ومبطّن. الزوج الوحيد الذي يناسب كل شيء.",
    details: ["جزء علوي جلد كامل الحبة", "نعل مطاطي معاد تدويره", "نعل داخلي مبطّن قابل للإزالة", "صناعة البرتغال"]
  },
  "suede-chelsea-boots": {
    name: "بوت تشيلسي شامواه",
    description:
      "بوت تشيلسي كلاسيكي من شامواه مقاوم للماء. جوانب مطاطية ونعل جلدي بخياطة جوديير مصمم لإعادة تجديد النعل.",
    details: ["شامواه مقاوم للماء", "نعل بخياطة جوديير", "جوانب مطاطية", "قابل لإعادة النعل"]
  },
  "woven-leather-slides": {
    name: "شبشب جلدي منسوج",
    description:
      "شبشب جلدي منسوج يدوياً بنعل داخلي مشكّل يلين مع الاستخدام. راحة الطقس الدافئ، مصنوع ليدوم.",
    details: ["جلد منسوج يدوياً", "نعل داخلي جلدي مشكّل", "نعل خارجي مطاطي", "صناعة إسبانيا"]
  },
  "heavyweight-canvas-tote": {
    name: "حقيبة توت قماشية ثقيلة",
    description:
      "حقيبة توت تتسع لكل شيء من قماش عضوي ثقيل بمقابض جلدية معززة. جيب داخلي يحافظ على الأشياء الصغيرة في متناولك.",
    details: ["قماش عضوي 18 أونصة", "مقابض جلد كامل الحبة", "جيب داخلي بسحاب", "غسيل آلي بماء بارد"]
  },
  "cashmere-scarf": {
    name: "وشاح كشمير",
    description: "وشاح بحجم سخي من كشمير منغولي من الدرجة A. خفيف كالريشة ودافئ بحواف ملفوفة يدوياً.",
    details: ["كشمير 100% من الدرجة A", "حواف ملفوفة يدوياً", "180 × 35 سم", "تنظيف جاف فقط"]
  },
  "full-grain-leather-belt": {
    name: "حزام جلد كامل الحبة",
    description:
      "حزام جلد كامل الحبة بعرض 3.5 سم بإبزيم نحاسي صلب. مصنوع في ورشة صغيرة تقطع الجلد منذ ثلاثة أجيال.",
    details: ["جلد كامل الحبة مدبوغ نباتياً", "إبزيم نحاسي صلب", "عرض 3.5 سم", "صناعة إيطاليا"]
  },
  "ribbed-wool-beanie": {
    name: "طاقية صوف مضلعة",
    description: "طاقية مضلعة محكمة من مزيج ميرينو ناعم. الحافة المطوية تضيف الدفء حيث تحتاجه.",
    details: ["مزيج صوف ميرينو", "حياكة مضلعة", "حافة مطوية", "غسيل يدوي بماء بارد"]
  }
};

export const arabicColors: Record<string, string> = {
  Black: "أسود",
  Blue: "أزرق",
  Bone: "عظمي",
  Camel: "جملي",
  Champagne: "شامبانيا",
  Charcoal: "فحمي",
  Chestnut: "كستنائي",
  Cocoa: "كاكاوي",
  Cream: "كريمي",
  Ecru: "إيكرو",
  Forest: "أخضر غامق",
  Grey: "رمادي",
  Indigo: "نيلي",
  Ink: "حبري",
  Khaki: "كاكي",
  Natural: "طبيعي",
  Navy: "كحلي",
  Oat: "شوفاني",
  Olive: "زيتوني",
  Poppy: "أحمر خشخاشي",
  "Raw Indigo": "نيلي خام",
  "Rinse Black": "أسود مغسول",
  Rust: "صدئ",
  Sage: "مريمية",
  Sand: "رملي",
  Sky: "سماوي",
  Stone: "حجري",
  Tan: "بني فاتح",
  Taupe: "بني رمادي",
  Terracotta: "طيني",
  Tobacco: "تبغي",
  "Washed Black": "أسود مغسول",
  White: "أبيض"
};

export function localizeCategoryName(slug: string | null | undefined, name: string, locale: Locale) {
  if (locale !== "ar" || !slug) return name;
  return arabicCategories[slug]?.name ?? name;
}

export function localizeCategoryDescription(
  slug: string | null | undefined,
  description: string | null | undefined,
  locale: Locale
) {
  if (locale !== "ar" || !slug) return description;
  return arabicCategories[slug]?.description ?? description;
}

export function localizeProduct<
  T extends { slug: string; name: string; description?: string | null; details?: string | null }
>(product: T, locale: Locale): T {
  if (locale !== "ar") return product;
  const translated = arabicProducts[product.slug];
  if (!translated) return product;
  return {
    ...product,
    name: translated.name,
    description: translated.description,
    details: JSON.stringify(translated.details)
  };
}

export function localizeDetails(slug: string, details: string[], locale: Locale) {
  if (locale !== "ar") return details;
  return arabicProducts[slug]?.details ?? details;
}

export function localizeColor(name: string, locale: Locale) {
  if (locale !== "ar") return name;
  return arabicColors[name] ?? name;
}

export function arabicProductSlugsMatching(query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  return Object.entries(arabicProducts)
    .filter(
      ([, product]) =>
        product.name.toLowerCase().includes(normalized) ||
        product.description.toLowerCase().includes(normalized)
    )
    .map(([slug]) => slug);
}

export const arabicGovernorates: Record<string, string> = {
  Cairo: "القاهرة",
  Giza: "الجيزة",
  Alexandria: "الإسكندرية",
  Dakahlia: "الدقهلية",
  Sharqia: "الشرقية",
  Qalyubia: "القليوبية",
  Gharbia: "الغربية",
  Monufia: "المنوفية",
  Beheira: "البحيرة",
  "Kafr El Sheikh": "كفر الشيخ",
  Damietta: "دمياط",
  "Port Said": "بورسعيد",
  Ismailia: "الإسماعيلية",
  Suez: "السويس",
  Fayoum: "الفيوم",
  "Beni Suef": "بني سويف",
  Minya: "المنيا",
  Assiut: "أسيوط",
  Sohag: "سوهاج",
  Qena: "قنا",
  Luxor: "الأقصر",
  Aswan: "أسوان",
  "Red Sea": "البحر الأحمر",
  "New Valley": "الوادي الجديد",
  Matrouh: "مطروح",
  "North Sinai": "شمال سيناء",
  "South Sinai": "جنوب سيناء"
};

export function localizeGovernorate(name: string, locale: Locale) {
  if (locale !== "ar") return name;
  return arabicGovernorates[name] ?? name;
}

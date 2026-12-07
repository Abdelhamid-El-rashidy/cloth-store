import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const img = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

type SeedProduct = {
  name: string;
  slug: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  sku: string;
  featured?: boolean;
  description: string;
  details: string[];
  sizes: string[];
  colors: { name: string; hex: string }[];
  images: string[];
};

const categories = [
  {
    name: "Tops",
    slug: "tops",
    description: "Everyday essentials in organic cotton and breathable linen.",
    image: img("1521572163474-6864f9cf17ab")
  },
  {
    name: "Outerwear",
    slug: "outerwear",
    description: "Layers built to last through every season.",
    image: img("1544022613-e87ca75a784a")
  },
  {
    name: "Bottoms",
    slug: "bottoms",
    description: "Denim, tailored trousers and easy skirts.",
    image: img("1542272604-787c3835535d")
  },
  {
    name: "Dresses",
    slug: "dresses",
    description: "Effortless silhouettes for day and night.",
    image: img("1515372039744-b8f02a3ae446")
  },
  {
    name: "Footwear",
    slug: "footwear",
    description: "Leather staples made for walking.",
    image: img("1549298916-b41d501d3772")
  },
  {
    name: "Accessories",
    slug: "accessories",
    description: "Finish the look with considered details.",
    image: img("1553062407-98eeb64c6a62")
  }
];

const products: SeedProduct[] = [
  {
    name: "Essential Organic Cotton Tee",
    slug: "essential-organic-cotton-tee",
    category: "tops",
    price: 79900,
    stock: 68,
    sku: "TEE-ORG-001",
    featured: true,
    description:
      "The tee you will reach for daily. Cut from heavyweight GOTS-certified organic cotton with a clean neckline that holds its shape wash after wash.",
    details: ["220gsm organic cotton", "Relaxed unisex fit", "Pre-shrunk and garment dyed", "Machine wash cold"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Bone", hex: "#e8e2d8" },
      { name: "Black", hex: "#1c1b19" },
      { name: "Sage", hex: "#7fa36f" }
    ],
    images: [img("1521572163474-6864f9cf17ab"), img("1503341504253-dff4815485f1")]
  },
  {
    name: "Relaxed Linen Shirt",
    slug: "relaxed-linen-shirt",
    category: "tops",
    price: 149900,
    compareAtPrice: 179900,
    stock: 34,
    sku: "SHI-LIN-002",
    featured: true,
    description:
      "A warm-weather staple woven from European flax. Naturally breathable with a soft, lived-in hand feel that improves with every wear.",
    details: ["100% European flax linen", "Relaxed camp collar", "Corozo buttons", "Made in Portugal"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Oat", hex: "#d9cbb6" },
      { name: "White", hex: "#f4f1ea" },
      { name: "Sky", hex: "#a8c0cf" }
    ],
    images: [img("1602810318383-e386cc2a3ccf"), img("1598033129183-c4f50c736f10")]
  },
  {
    name: "Ribbed Knit Long Sleeve",
    slug: "ribbed-knit-long-sleeve",
    category: "tops",
    price: 119900,
    stock: 42,
    sku: "KNIT-RIB-003",
    description:
      "A fitted, second-skin layer in a fine rib knit. The discounted staple that works alone or beneath an overshirt.",
    details: ["Pima cotton blend", "Fine 2x2 rib", "Slightly cropped body", "Machine wash delicate"],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Cocoa", hex: "#6d4c3d" },
      { name: "Cream", hex: "#efe7d9" },
      { name: "Charcoal", hex: "#3a3936" }
    ],
    images: [img("1434389677669-e08b4cac3105"), img("1509631179647-0177331693ae")]
  },
  {
    name: "Classic Oxford Shirt",
    slug: "classic-oxford-shirt",
    category: "tops",
    price: 159900,
    stock: 26,
    sku: "SHI-OXF-004",
    description:
      "An everyday Oxford with a soft button-down collar and a tailored-but-easy fit. Built from long-staple cotton for a crisp finish.",
    details: ["100% long-staple cotton", "Button-down collar", "Single chest pocket", "Machine wash warm"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    colors: [
      { name: "White", hex: "#f7f5ef" },
      { name: "Blue", hex: "#9db6cf" }
    ],
    images: [img("1598033129183-c4f50c736f10"), img("1602810318383-e386cc2a3ccf")]
  },
  {
    name: "Wool Blend Overcoat",
    slug: "wool-blend-overcoat",
    category: "outerwear",
    price: 549900,
    compareAtPrice: 649900,
    stock: 18,
    sku: "COA-WOL-005",
    featured: true,
    description:
      "A tailored double-faced overcoat in a recycled wool blend. Sharp shoulders, a hidden placket and deep pockets — designed to be worn for decades.",
    details: ["70% recycled wool, 30% polyamide", "Double-faced construction", "Horn buttons", "Dry clean only"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Camel", hex: "#b8906a" },
      { name: "Charcoal", hex: "#3a3936" }
    ],
    images: [img("1544022613-e87ca75a784a"), img("1539533113208-f6df8cc8b543")]
  },
  {
    name: "Cropped Denim Jacket",
    slug: "cropped-denim-jacket",
    category: "outerwear",
    price: 279900,
    stock: 30,
    sku: "JAC-DEN-006",
    description:
      "A modern take on the trucker jacket, cut slightly cropped with a boxy shoulder. Rigid selvedge denim that breaks in beautifully.",
    details: ["13oz rigid selvedge denim", "Boxy cropped fit", "Copper rivets", "Wash cold inside out"],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Indigo", hex: "#3c4e68" },
      { name: "Washed Black", hex: "#4a4a4a" }
    ],
    images: [img("1551537482-f2075a1d41f2"), img("1523206489230-c012c64b2b48")]
  },
  {
    name: "Quilted Puffer Vest",
    slug: "quilted-puffer-vest",
    category: "outerwear",
    price: 229900,
    stock: 24,
    sku: "VES-PUF-007",
    description:
      "A lightweight layer filled with recycled down. Diamond quilting traps warmth without the bulk — perfect for transitional weather.",
    details: ["Recycled down fill", "Diamond quilted shell", "Two-way front zip", "Packable into pocket"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Olive", hex: "#5c6448" },
      { name: "Black", hex: "#1c1b19" }
    ],
    images: [img("1548126032-079a0fb0099d"), img("1601924994987-69e26d50dc26")]
  },
  {
    name: "Belted Trench Coat",
    slug: "belted-trench-coat",
    category: "outerwear",
    price: 489900,
    stock: 14,
    sku: "COA-TRE-008",
    description:
      "A timeless trench in water-repellent cotton gabardine. Adjustable belt, storm flap and a generous length for a polished finish.",
    details: ["Water-repellent cotton gabardine", "Adjustable belt", "Storm flap and epaulettes", "Dry clean recommended"],
    sizes: ["S", "M", "L"],
    colors: [
      { name: "Stone", hex: "#c2b49b" },
      { name: "Navy", hex: "#2b3444" }
    ],
    images: [img("1591047139829-d91aecb6caea"), img("1539533113208-f6df8cc8b543")]
  },
  {
    name: "Straight-Leg Selvedge Jeans",
    slug: "straight-leg-selvedge-jeans",
    category: "bottoms",
    price: 289900,
    stock: 36,
    sku: "JEA-SEL-009",
    featured: true,
    description:
      "Japanese selvedge denim with a classic straight leg and mid rise. Rigid at first, then moulded to you over time.",
    details: ["13.5oz Japanese selvedge denim", "Straight leg, mid rise", "Hidden rivets", "Wash sparingly"],
    sizes: ["28", "30", "32", "34", "36"],
    colors: [
      { name: "Raw Indigo", hex: "#33465f" },
      { name: "Rinse Black", hex: "#2b2b2b" }
    ],
    images: [img("1542272604-787c3835535d"), img("1475178626620-a4d074967452")]
  },
  {
    name: "Tailored Wide-Leg Trousers",
    slug: "tailored-wide-leg-trousers",
    category: "bottoms",
    price: 199900,
    stock: 28,
    sku: "TRO-WID-010",
    description:
      "Fluid wide-leg trousers with a high waist and pressed crease. Cut from a drapey wool-blend suiting that moves with you.",
    details: ["Wool-blend suiting", "High rise with crease", "Side pockets", "Dry clean only"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Black", hex: "#1c1b19" },
      { name: "Taupe", hex: "#a89a87" }
    ],
    images: [img("1594633312681-425c7b97ccd1"), img("1509551388413-e18d0ac5d495")]
  },
  {
    name: "Pleated Midi Skirt",
    slug: "pleated-midi-skirt",
    category: "bottoms",
    price: 169900,
    stock: 32,
    sku: "SKI-PLE-011",
    description:
      "A knife-pleated midi with beautiful movement. The elasticated waist keeps it comfortable while the pleats keep it sharp.",
    details: ["Recycled polyester crepe", "Elasticated waist", "Midi length", "Machine wash cold"],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Forest", hex: "#31452c" },
      { name: "Sand", hex: "#cfbfa4" },
      { name: "Black", hex: "#1c1b19" }
    ],
    images: [img("1583496661160-fb5886a0aaaa"), img("1490481651871-ab68de25d43d")]
  },
  {
    name: "Relaxed Chino Shorts",
    slug: "relaxed-chino-shorts",
    category: "bottoms",
    price: 109900,
    stock: 44,
    sku: "SHO-CHI-012",
    description:
      "Easy 7-inch chino shorts in a brushed cotton twill. Garment dyed for a soft, broken-in colour from day one.",
    details: ["Brushed cotton twill", "7-inch inseam", "Garment dyed", "Machine wash warm"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Khaki", hex: "#b3a383" },
      { name: "Navy", hex: "#2b3444" }
    ],
    images: [img("1591195853828-11db59a44f6b"), img("1473966968600-fa801b869a1a")]
  },
  {
    name: "Silk Slip Dress",
    slug: "silk-slip-dress",
    category: "dresses",
    price: 349900,
    stock: 16,
    sku: "DRE-SIL-013",
    featured: true,
    description:
      "A bias-cut slip in lustrous 100% silk. Adjustable straps and a fluid drape make it as easy at dinner as it is layered under a knit.",
    details: ["100% mulberry silk", "Bias cut", "Adjustable straps", "Dry clean only"],
    sizes: ["XS", "S", "M", "L"],
    colors: [
      { name: "Champagne", hex: "#d8c3a5" },
      { name: "Ink", hex: "#2a2f3a" }
    ],
    images: [img("1595777457583-95e059d581b8"), img("1496747611176-843222e1e57c")]
  },
  {
    name: "Tiered Cotton Sundress",
    slug: "tiered-cotton-sundress",
    category: "dresses",
    price: 219900,
    compareAtPrice: 259900,
    stock: 22,
    sku: "DRE-SUN-014",
    description:
      "A breezy tiered sundress in crisp cotton poplin. Pockets included, because summer should be effortless.",
    details: ["100% cotton poplin", "Tiered skirt with pockets", "Lined bodice", "Machine wash cold"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "White", hex: "#f4f1ea" },
      { name: "Poppy", hex: "#c05a4a" }
    ],
    images: [img("1515372039744-b8f02a3ae446"), img("1490481651871-ab68de25d43d")]
  },
  {
    name: "Wrap Midi Dress",
    slug: "wrap-midi-dress",
    category: "dresses",
    price: 279900,
    stock: 20,
    sku: "DRE-WRA-015",
    description:
      "A flattering wrap silhouette in a fluid viscose crepe. The tie waist adjusts to you, with a midi hem that works year-round.",
    details: ["LENZING™ ECOVERO™ viscose", "Adjustable wrap tie", "Midi length", "Machine wash cold"],
    sizes: ["XS", "S", "M", "L", "XL"],
    colors: [
      { name: "Terracotta", hex: "#b26339" },
      { name: "Black", hex: "#1c1b19" }
    ],
    images: [img("1496747611176-843222e1e57c"), img("1595777457583-95e059d581b8")]
  },
  {
    name: "Leather Court Sneakers",
    slug: "leather-court-sneakers",
    category: "footwear",
    price: 319900,
    stock: 40,
    sku: "SHO-COU-016",
    featured: true,
    description:
      "A minimal court sneaker in full-grain leather with a cushioned recycled-rubber sole. The one pair that goes with everything.",
    details: ["Full-grain leather upper", "Recycled rubber sole", "Removable cushioned insole", "Made in Portugal"],
    sizes: ["38", "39", "40", "41", "42", "43", "44"],
    colors: [
      { name: "White", hex: "#f1eee7" },
      { name: "Black", hex: "#1c1b19" }
    ],
    images: [img("1549298916-b41d501d3772"), img("1600269452121-4f2416e55c28")]
  },
  {
    name: "Suede Chelsea Boots",
    slug: "suede-chelsea-boots",
    category: "footwear",
    price: 429900,
    stock: 24,
    sku: "SHO-CHE-017",
    description:
      "Classic Chelsea boots in water-resistant suede. Elastic gussets and a Goodyear-welted leather sole built to be resoled.",
    details: ["Water-resistant suede", "Goodyear-welted sole", "Elastic side gussets", "Resoleable construction"],
    sizes: ["39", "40", "41", "42", "43", "44"],
    colors: [
      { name: "Tobacco", hex: "#7a5233" },
      { name: "Black", hex: "#262523" }
    ],
    images: [img("1608256246200-53e635b5b65f"), img("1603487742131-4160ec999306")]
  },
  {
    name: "Woven Leather Slides",
    slug: "woven-leather-slides",
    category: "footwear",
    price: 159900,
    stock: 30,
    sku: "SHO-SLI-018",
    description:
      "Hand-woven leather slides with a moulded footbed that softens with wear. Warm-weather ease, made to last.",
    details: ["Hand-woven leather", "Moulded leather footbed", "Rubber outsole", "Made in Spain"],
    sizes: ["38", "39", "40", "41", "42", "43"],
    colors: [
      { name: "Tan", hex: "#b08a5e" },
      { name: "Black", hex: "#1c1b19" }
    ],
    images: [img("1603487742131-4160ec999306"), img("1549298916-b41d501d3772")]
  },
  {
    name: "Heavyweight Canvas Tote",
    slug: "heavyweight-canvas-tote",
    category: "accessories",
    price: 99900,
    stock: 60,
    sku: "ACC-TOT-019",
    featured: true,
    description:
      "A carry-everything tote in heavyweight organic canvas with reinforced leather handles. Interior pocket keeps the small stuff findable.",
    details: ["18oz organic canvas", "Full-grain leather handles", "Interior zip pocket", "Machine wash cold"],
    sizes: ["One Size"],
    colors: [
      { name: "Natural", hex: "#d9cfb8" },
      { name: "Black", hex: "#1c1b19" },
      { name: "Olive", hex: "#5c6448" }
    ],
    images: [img("1553062407-98eeb64c6a62"), img("1544816155-12df9643f363")]
  },
  {
    name: "Cashmere Scarf",
    slug: "cashmere-scarf",
    category: "accessories",
    price: 179900,
    stock: 28,
    sku: "ACC-SCA-020",
    description:
      "A generously sized scarf in Grade-A Mongolian cashmere. Featherlight, warm and finished with a hand-rolled edge.",
    details: ["100% Grade-A cashmere", "Hand-rolled edges", "180 x 35 cm", "Dry clean only"],
    sizes: ["One Size"],
    colors: [
      { name: "Camel", hex: "#b8906a" },
      { name: "Grey", hex: "#8b8b85" },
      { name: "Forest", hex: "#31452c" }
    ],
    images: [img("1520903920243-00d872a2d1c9"), img("1601924994987-69e26d50dc26")]
  },
  {
    name: "Full-Grain Leather Belt",
    slug: "full-grain-leather-belt",
    category: "accessories",
    price: 129900,
    stock: 38,
    sku: "ACC-BEL-021",
    description:
      "A 3.5cm full-grain leather belt with a solid brass buckle. Made in a small workshop that has been cutting leather for three generations.",
    details: ["Vegetable-tanned full-grain leather", "Solid brass buckle", "3.5cm width", "Made in Italy"],
    sizes: ["S", "M", "L", "XL"],
    colors: [
      { name: "Chestnut", hex: "#7a5233" },
      { name: "Black", hex: "#1c1b19" }
    ],
    images: [img("1624222247344-550fb60583dc"), img("1553062407-98eeb64c6a62")]
  },
  {
    name: "Ribbed Wool Beanie",
    slug: "ribbed-wool-beanie",
    category: "accessories",
    price: 69900,
    stock: 50,
    sku: "ACC-BEA-022",
    description:
      "A snug ribbed beanie knitted from a soft merino blend. The folded cuff adds warmth where it counts.",
    details: ["Merino wool blend", "Ribbed knit", "Folded cuff", "Hand wash cold"],
    sizes: ["One Size"],
    colors: [
      { name: "Charcoal", hex: "#3a3936" },
      { name: "Ecru", hex: "#e3d9c6" },
      { name: "Rust", hex: "#a8543a" }
    ],
    images: [img("1576871337622-98d48d1cf531"), img("1520903920243-00d872a2d1c9")]
  }
];

async function main() {
  console.log("🌱 Seeding Vecloes database...");

  // Reset (order matters for FK constraints)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.review.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("Demo123!", 10);

  const admin = await prisma.user.create({
    data: {
      email: "admin@vecloes.com",
      name: "Vecloes Admin",
      passwordHash: password,
      role: "ADMIN"
    }
  });

  const demo = await prisma.user.create({
    data: {
      email: "demo@vecloes.com",
      name: "Nour Hassan",
      passwordHash: password,
      role: "CUSTOMER"
    }
  });

  const sofia = await prisma.user.create({
    data: {
      email: "salma@example.com",
      name: "Salma Adel",
      passwordHash: password,
      role: "CUSTOMER"
    }
  });

  const marcus = await prisma.user.create({
    data: {
      email: "omar@example.com",
      name: "Omar Khaled",
      passwordHash: password,
      role: "CUSTOMER"
    }
  });

  await prisma.address.create({
    data: {
      userId: demo.id,
      fullName: "Nour Hassan",
      line1: "12 El-Nasr Street, Heliopolis",
      city: "Cairo",
      state: "Cairo",
      postalCode: "11511",
      country: "Egypt",
      phone: "01012345678",
      isDefault: true
    }
  });

  const categoryBySlug = new Map<string, string>();
  for (const category of categories) {
    const created = await prisma.category.create({ data: category });
    categoryBySlug.set(category.slug, created.id);
  }

  const productBySlug = new Map<string, string>();
  for (const product of products) {
    const { category, details, sizes, colors, images, ...rest } = product;
    const created = await prisma.product.create({
      data: {
        ...rest,
        details: JSON.stringify(details),
        sizes: JSON.stringify(sizes),
        colors: JSON.stringify(colors),
        categoryId: categoryBySlug.get(category)!,
        images: {
          create: images.map((url, index) => ({
            url,
            alt: `${product.name} — view ${index + 1}`,
            position: index
          }))
        }
      }
    });
    productBySlug.set(product.slug, created.id);
  }

  const reviewSeed: Array<{
    product: string;
    user: string;
    rating: number;
    title: string;
    body: string;
  }> = [
    {
      product: "essential-organic-cotton-tee",
      user: sofia.id,
      rating: 5,
      title: "The perfect everyday tee",
      body: "Heavier than I expected in the best way. It has held its shape through ten washes and the bone colour is gorgeous."
    },
    {
      product: "essential-organic-cotton-tee",
      user: marcus.id,
      rating: 4,
      title: "Great fit, runs slightly large",
      body: "Lovely fabric and construction. I sized down and the fit is spot on now."
    },
    {
      product: "wool-blend-overcoat",
      user: demo.id,
      rating: 5,
      title: "Worth every penny",
      body: "The tailoring is exceptional for the price. It looks far more expensive than it is and the camel colour is beautiful."
    },
    {
      product: "straight-leg-selvedge-jeans",
      user: sofia.id,
      rating: 5,
      title: "Beautiful denim",
      body: "Stiff at first but they have moulded to me perfectly. The indigo fades are already looking great."
    },
    {
      product: "leather-court-sneakers",
      user: marcus.id,
      rating: 4,
      title: "Clean and comfortable",
      body: "Really versatile. Took a couple of days to break in but now they are my go-to pair."
    },
    {
      product: "heavyweight-canvas-tote",
      user: demo.id,
      rating: 5,
      title: "Carries everything",
      body: "This has replaced three bags. Sturdy canvas, great handles, and the interior pocket is genuinely useful."
    }
  ];

  for (const review of reviewSeed) {
    await prisma.review.create({
      data: {
        productId: productBySlug.get(review.product)!,
        userId: review.user,
        rating: review.rating,
        title: review.title,
        body: review.body
      }
    });
  }

  // A couple of demo orders for the dashboard
  const tee = productBySlug.get("essential-organic-cotton-tee")!;
  const coat = productBySlug.get("wool-blend-overcoat")!;
  const tote = productBySlug.get("heavyweight-canvas-tote")!;

  await prisma.order.create({
    data: {
      orderNumber: "VCL-DEMO0001",
      userId: demo.id,
      email: demo.email,
      status: "DELIVERED",
      paymentStatus: "PAID",
      paymentMethod: "INSTAPAY",
      paymentRef: "IP-447190235",
      subtotal: 79900 + 549900,
      shipping: 0,
      tax: 77344,
      total: 629800,
      shippingAddress: JSON.stringify({
        fullName: "Nour Hassan",
        line1: "12 El-Nasr Street, Heliopolis",
        city: "Cairo",
        state: "Cairo",
        postalCode: "11511",
        country: "Egypt"
      }),
      items: {
        create: [
          {
            productId: tee,
            name: "Essential Organic Cotton Tee",
            price: 79900,
            quantity: 1,
            size: "M",
            color: "Bone"
          },
          {
            productId: coat,
            name: "Wool Blend Overcoat",
            price: 549900,
            quantity: 1,
            size: "M",
            color: "Camel"
          }
        ]
      }
    }
  });

  await prisma.order.create({
    data: {
      orderNumber: "VCL-DEMO0002",
      userId: sofia.id,
      email: sofia.email,
      status: "PROCESSING",
      paymentStatus: "PAID",
      paymentMethod: "VODAFONE_CASH",
      paymentRef: "VC-882031775",
      subtotal: 99900,
      shipping: 7500,
      tax: 12268,
      total: 107400,
      shippingAddress: JSON.stringify({
        fullName: "Salma Adel",
        line1: "18 El-Thawra Street, Zamalek",
        city: "Giza",
        state: "Giza",
        postalCode: "12611",
        country: "Egypt"
      }),
      items: {
        create: [
          {
            productId: tote,
            name: "Heavyweight Canvas Tote",
            price: 99900,
            quantity: 1,
            size: "One Size",
            color: "Natural"
          }
        ]
      }
    }
  });

  await prisma.wishlistItem.create({
    data: { userId: demo.id, productId: coat }
  });

  console.log(
    `✅ Seeded ${categories.length} categories, ${products.length} products, ${reviewSeed.length} reviews.`
  );
  console.log("   Admin:    admin@vecloes.com / Demo123!");
  console.log("   Customer: demo@vecloes.com / Demo123!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

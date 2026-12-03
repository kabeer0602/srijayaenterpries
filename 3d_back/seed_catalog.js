const { pool } = require('./src/config/db');

// Helper to make slug
function makeSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// 10 Curated Luxury Categories (5 Men, 5 Women)
const categories = [
  // MEN'S COLLECTIONS
  {
    name: "Men's Tailored Suits & Tuxedos",
    slug: "mens-suits-tuxedos",
    description: "Bespoke Italian cut jackets, peak-lapel tuxedos, and structured two-piece suits.",
    imageUrl: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80"
  },
  {
    name: "Men's Luxury Outerwear & Coats",
    slug: "mens-outerwear-coats",
    description: "Double-faced cashmere overcoats, Japanese gabardine trench coats, and wool capes.",
    imageUrl: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80"
  },
  {
    name: "Men's Silk & Cashmere Knitwear",
    slug: "mens-knitwear-sweaters",
    description: "Pure Mongolian cashmere crewnecks, fine-gauge silk knit pullovers, and ribbed cardigans.",
    imageUrl: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80"
  },
  {
    name: "Men's Atelier Streetwear & Hoodies",
    slug: "mens-streetwear-hoodies",
    description: "Heavyweight 550 GSM loopback cotton hoodies, dropped-shoulder sweatshirts, and relaxed luxury.",
    imageUrl: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80"
  },
  {
    name: "Men's Luxury Shirts & Overshirts",
    slug: "mens-shirts-overshirts",
    description: "Sea Island cotton dress shirts, silk evening tops, and wool flannel overshirts.",
    imageUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80"
  },

  // WOMEN'S COLLECTIONS
  {
    name: "Women's Haute Couture Dresses & Gowns",
    slug: "womens-dresses-gowns",
    description: "Sculptural evening gowns, silk bias-cut slip dresses, and velvet cocktail silhouettes.",
    imageUrl: "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1000&q=80"
  },
  {
    name: "Women's Cashmere Knits & Cardigans",
    slug: "womens-cashmere-knits",
    description: "Ultra-soft Mongolian cashmere sweaters, draped cardigans, and cocoon knit pullovers.",
    imageUrl: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80"
  },
  {
    name: "Women's Tailored Blazers & Trench Coats",
    slug: "womens-blazers-coats",
    description: "Hourglass tailored wool blazers, belted water-resistant trench coats, and cape jackets.",
    imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80"
  },
  {
    name: "Women's Silk Blouses & Tops",
    slug: "womens-silk-blouses",
    description: "Mulberry silk chiffon blouses, cowl neck drape tops, and tailored poplin shirts.",
    imageUrl: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=80"
  },
  {
    name: "Women's Designer Handbags & Leather Goods",
    slug: "womens-handbags-leather",
    description: "Handcrafted Tuscan calfskin totes, architectural baguettes, and evening minaudières.",
    imageUrl: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80"
  }
];

// 10 Curated Products per Category (100 total)
const productsData = [
  // 1. Men's Tailored Suits & Tuxedos (10 products)
  {
    categorySlug: "mens-suits-tuxedos",
    gender: "men",
    items: [
      {
        title: "L’Atelier Obsidian Velvet Tuxedo Blazer",
        price: 68000,
        compareAtPrice: 78000,
        sku: "KLB-MSUIT-001",
        description: "Midnight obsidian Italian cotton-silk velvet tuxedo jacket with silk grosgrain peak lapels and covered buttons.",
        images: ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Midnight Blue"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Savile Double-Breasted Chalkstripe Suit",
        price: 92000,
        compareAtPrice: 105000,
        sku: "KLB-MSUIT-002",
        description: "Woven in Yorkshire using Super 150s virgin wool. Features hand-finished roped shoulders and six-button front.",
        images: ["https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Charcoal Grey", "Navy Chalkstripe"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Roma Tailored Wool-Silk Two-Piece Suit",
        price: 84000,
        compareAtPrice: 95000,
        sku: "KLB-MSUIT-003",
        description: "Soft Neapolitan shoulder design crafted with a lightweight tropical wool and Mulberry silk weave.",
        images: ["https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Slate Grey", "Camel Tan"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Milano Peak-Lapel Dinner Jacket",
        price: 58000,
        compareAtPrice: 66000,
        sku: "KLB-MSUIT-004",
        description: "Refined dinner jacket featuring structured canvas chest piece and pure silk faille lapel facings.",
        images: ["https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Ivory Cream", "Obsidian Black"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Verona Classic Single-Breasted Blazer",
        price: 49500,
        compareAtPrice: 56000,
        sku: "KLB-MSUIT-005",
        description: "Unstructured hop-sack wool blazer with genuine buffalo horn buttons and dual side vents.",
        images: ["https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Deep Navy", "Olive Olive"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Capri Linen-Silk Summer Atelier Suit",
        price: 76000,
        compareAtPrice: 85000,
        sku: "KLB-MSUIT-006",
        description: "Breathable Irish linen blended with raw silk yarn, tailored for warm gala evenings.",
        images: ["https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1550246140-5119ae4790b8?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Sand Beige", "Sage White"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "The Sovereign Three-Piece Wool Tuxedo",
        price: 115000,
        compareAtPrice: 130000,
        sku: "KLB-MSUIT-007",
        description: "Complete formal set including jacket, tailored waistcoat, and flat-front trousers with silk side braid.",
        images: ["https://images.unsplash.com/photo-1550246140-5119ae4790b8?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black"],
        sizes: ["S", "M", "L", "XL", "XXL"]
      },
      {
        title: "Bespoke Glen Plaid Double-Breasted Suit",
        price: 89000,
        compareAtPrice: 98000,
        sku: "KLB-MSUIT-008",
        description: "Subtle Prince of Wales Glen check in brushed wool flannel with high-rise pleated trousers.",
        images: ["https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Charcoal Plaid"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Monaco Silk Jacquard Evening Tuxedo",
        price: 108000,
        compareAtPrice: 125000,
        sku: "KLB-MSUIT-009",
        description: "Intricately woven tonal baroque jacquard motif with satin shawl collar and silk lining.",
        images: ["https://images.unsplash.com/photo-1520975916090-3105956dac38?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Midnight Black", "Emerald Jacquard"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Florence Structured Mohair-Wool Suit",
        price: 82000,
        compareAtPrice: 94000,
        sku: "KLB-MSUIT-010",
        description: "Resilient English mohair wool blend that resists creasing and provides a razor-sharp silhouette.",
        images: ["https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Steel Blue", "Classic Black"],
        sizes: ["M", "L", "XL"]
      }
    ]
  },

  // 2. Men's Luxury Outerwear & Overcoats (10 products)
  {
    categorySlug: "mens-outerwear-coats",
    gender: "men",
    items: [
      {
        title: "L’Atelier Double-Breasted Cashmere Overcoat",
        price: 78000,
        compareAtPrice: 88000,
        sku: "KLB-MCOAT-001",
        description: "Double-faced 100% Italian cashmere with hand-pick stitching, wide peak lapels, and horn buttons.",
        images: ["https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Camel Brown", "Obsidian Black"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Sartorial Storm-Flap Trench in Slate Grey",
        price: 54000,
        compareAtPrice: 62000,
        sku: "KLB-MCOAT-002",
        description: "Japanese technical cotton gabardine trench coat featuring raglan sleeves and storm shield.",
        images: ["https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Slate Grey", "Olive Khaki"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Tuscan Belted Shearling Longcoat",
        price: 135000,
        compareAtPrice: 155000,
        sku: "KLB-MCOAT-003",
        description: "Hand-curated Spanish Merino shearling with a soft nappa exterior finish and horn buckle belt.",
        images: ["https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Cognac Brown", "Dark Espresso"],
        sizes: ["M", "L"]
      },
      {
        title: "Highland Wool-Cashmere Balmoral Coat",
        price: 64000,
        compareAtPrice: 72000,
        sku: "KLB-MCOAT-004",
        description: "Fly-front minimalist overcoat crafted in heavy melton wool-cashmere with viscose cupro lining.",
        images: ["https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Charcoal Melange", "Navy Blue"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Grosvenor Raglan Chesterfield Coat",
        price: 72000,
        compareAtPrice: 82000,
        sku: "KLB-MCOAT-005",
        description: "Velvet collar detail on double-weave virgin wool herringbone cloth with ticket pocket.",
        images: ["https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Herringbone Black", "British Tan"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Atelier Waterproof Silk-Nylon Mac",
        price: 46000,
        compareAtPrice: 52000,
        sku: "KLB-MCOAT-006",
        description: "Ultra-lightweight laminated silk and technical nylon rain mac with concealed horn placket.",
        images: ["https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Matte Black", "Stone White"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Alpine Goose Down Quilted Wool Parka",
        price: 88000,
        compareAtPrice: 98000,
        sku: "KLB-MCOAT-007",
        description: "Stormproof Loro Piana treated wool shell stuffed with 800-fill power European white goose down.",
        images: ["https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Forest Green", "Obsidian"],
        sizes: ["M", "L", "XL", "XXL"]
      },
      {
        title: "Vittorio Oversized Wool Wrap Coat",
        price: 69000,
        compareAtPrice: 77000,
        sku: "KLB-MCOAT-008",
        description: "Relaxed drop-shoulder silhouette with self-fabric sash belt and deep patch pockets.",
        images: ["https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Oatmeal Melange", "Jet Black"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Military Peacoat with Sterling Hardware",
        price: 58000,
        compareAtPrice: 65000,
        sku: "KLB-MCOAT-009",
        description: "Dense 32oz melton wool naval jacket with branded palladium-finished anchor buttons.",
        images: ["https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Midnight Navy"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Suede Leather Safari Overshirt Coat",
        price: 96000,
        compareAtPrice: 110000,
        sku: "KLB-MCOAT-010",
        description: "Velvety Tuscan calf suede jacket with four bellows pockets and internal silk lining.",
        images: ["https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Cigar Suede", "Olive Suede"],
        sizes: ["S", "M", "L", "XL"]
      }
    ]
  },

  // 3. Men's Silk & Cashmere Knitwear (10 products)
  {
    categorySlug: "mens-knitwear-sweaters",
    gender: "men",
    items: [
      {
        title: "Pure Mongolian Cashmere Mockneck",
        price: 32000,
        compareAtPrice: 38000,
        sku: "KLB-MKNIT-001",
        description: "Grade-A 2-ply 100% Mongolian cashmere with tubular ribbed trims and zero-pilling guarantee.",
        images: ["https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Ivory Cream", "Charcoal", "Burgundy"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Silk-Cashmere Fine Gauge Turtleneck",
        price: 28500,
        compareAtPrice: 34000,
        sku: "KLB-MKNIT-002",
        description: "70% cashmere and 30% mulberry silk spun into an ultra-fine 18-gauge lightweight knit.",
        images: ["https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Slate Grey"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Chunky Cable-Knit Wool Fisherman Sweater",
        price: 36000,
        compareAtPrice: 42000,
        sku: "KLB-MKNIT-003",
        description: "Traditional honeycomb and cable stitching in heavyweight British Geelong lambswool.",
        images: ["https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Ecru Natural", "Navy Blue"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Shawl Collar Cashmere Cardigan",
        price: 48000,
        compareAtPrice: 56000,
        sku: "KLB-MKNIT-004",
        description: "Luxurious 4-ply cardigan with ribbed shawl lapel and genuine braided leather buttons.",
        images: ["https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Espresso Brown", "Camel Tan"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Milanese Ribbed Half-Zip Cashmere Pullover",
        price: 34000,
        compareAtPrice: 39000,
        sku: "KLB-MKNIT-005",
        description: "Features palladium metal zipper with engraved atelier logo puller and reinforced elbow patches.",
        images: ["https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Midnight Blue", "Heather Grey"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Waffle-Stitch Merino Wool Crewneck",
        price: 24000,
        compareAtPrice: 28000,
        sku: "KLB-MKNIT-006",
        description: "Thermal textured waffle weave knit in extra-fine 19.5 micron Australian Merino wool.",
        images: ["https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Olive Green", "Charcoal Black"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Silk-Linen Summer Knit Polo",
        price: 22500,
        compareAtPrice: 26000,
        sku: "KLB-MKNIT-007",
        description: "Open-collar resort polo knit with cooling flax linen and lustrous silk thread.",
        images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Vanilla Cream", "Terracotta"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Brushed Mohair Ombre Sweater",
        price: 38000,
        compareAtPrice: 44000,
        sku: "KLB-MKNIT-008",
        description: "Hand-brushed South African kid mohair featuring a graduated midnight-to-charcoal gradient fade.",
        images: ["https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Ombre Midnight", "Desert Dusk"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Intarsia Geometric Cashmere Jumper",
        price: 42000,
        compareAtPrice: 49000,
        sku: "KLB-MKNIT-009",
        description: "Architectural color-block pattern created using traditional intarsia hand-knitting techniques.",
        images: ["https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Architectural Monochrome"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Sleeveless Cashmere Atelier Sweater Vest",
        price: 21000,
        compareAtPrice: 25000,
        sku: "KLB-MKNIT-010",
        description: "Deep V-neck sweater vest designed for layered styling beneath tailored jackets.",
        images: ["https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Slate Grey", "Camel Tan"],
        sizes: ["S", "M", "L"]
      }
    ]
  },

  // 4. Men's Atelier Streetwear & Hoodies (10 products)
  {
    categorySlug: "mens-streetwear-hoodies",
    gender: "men",
    items: [
      {
        title: "Atelier Heavyweight 600 GSM Loopback Hoodie",
        price: 26000,
        compareAtPrice: 30000,
        sku: "KLB-MSTR-001",
        description: "Milled in Portugal from 100% organic custom-dyed loopback cotton with double-layer seamless hood.",
        images: ["https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Washed Obsidian", "Chalk White"],
        sizes: ["S", "M", "L", "XL", "XXL"]
      },
      {
        title: "Monogram Embossed Drop-Shoulder Sweatshirt",
        price: 22000,
        compareAtPrice: 26000,
        sku: "KLB-MSTR-002",
        description: "High-density tonal monogram debossing across chest with raw-edge flatlock seam construction.",
        images: ["https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Vintage Charcoal", "Sandstone"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "French Terry Zip-Up Hoodie with Raccagni Zip",
        price: 28000,
        compareAtPrice: 32000,
        sku: "KLB-MSTR-003",
        description: "Italian two-way Raccagni zipper and custom aglets on heavy 520 GSM combed cotton.",
        images: ["https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Olive Drab"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Vintage Mineral Wash Oversized T-Shirt",
        price: 14500,
        compareAtPrice: 17000,
        sku: "KLB-MSTR-004",
        description: "280 GSM heavyweight jersey subjected to a custom mineral enzyme stone-wash treatment.",
        images: ["https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Washed Ash", "Sunken Blue"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Tailored Cargo Trousers in Technical Wool",
        price: 34000,
        compareAtPrice: 39000,
        sku: "KLB-MSTR-005",
        description: "Bespoke construction meets street utility with hidden magnetic cargo pockets and cobra buckle belt.",
        images: ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Matte Black", "Field Olive"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Atelier Distressed Cashmere-Cotton Hoodie",
        price: 39000,
        compareAtPrice: 45000,
        sku: "KLB-MSTR-006",
        description: "85% cotton and 15% cashmere blend with hand-applied micro-distressing along hems and cuffs.",
        images: ["https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Aged Iron", "Raw Ecru"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Silk-Lined Track Jacket in Heavy Twill",
        price: 38000,
        compareAtPrice: 44000,
        sku: "KLB-MSTR-007",
        description: "Stand-collar luxury track jacket fully lined in pure cupro silk with minimal branded metal plate.",
        images: ["https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Midnight Blue", "Bone White"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Pleated Wide-Leg Lounge Pants",
        price: 26000,
        compareAtPrice: 30000,
        sku: "KLB-MSTR-008",
        description: "Flowing double-pleated sweatpants crafted from ultra-dense loopback french terry with drawstring waist.",
        images: ["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Charcoal Melange"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Couture Nylon Bomber Jacket with Down Fill",
        price: 52000,
        compareAtPrice: 60000,
        sku: "KLB-MSTR-009",
        description: "Heavy Italian twill nylon shell with ribbed wool collar, goose down warmth, and utility arm pocket.",
        images: ["https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Sage Green", "Black Gloss"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Thermal Long Sleeve Waffle Shirt",
        price: 16500,
        compareAtPrice: 19000,
        sku: "KLB-MSTR-010",
        description: "Heavyweight 380 GSM thermal waffle layering shirt with curved hem and reinforced crew neckline.",
        images: ["https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Chalk Cream", "Washed Black"],
        sizes: ["S", "M", "L", "XL"]
      }
    ]
  },

  // 5. Men's Luxury Shirts & Overshirts (10 products)
  {
    categorySlug: "mens-shirts-overshirts",
    gender: "men",
    items: [
      {
        title: "Sea Island Cotton Spread Collar Dress Shirt",
        price: 24000,
        compareAtPrice: 28000,
        sku: "KLB-MSHRT-001",
        description: "Hand-harvested West Indian Sea Island cotton woven with mother-of-pearl buttons and removable stays.",
        images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Crisp White", "Ice Blue"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Mulberry Silk Crepe Evening Shirt",
        price: 38000,
        compareAtPrice: 44000,
        sku: "KLB-MSHRT-002",
        description: "Heavy 22 momme matte silk crepe with concealed button placket and double French cuffs.",
        images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Pearl Ivory"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Virgin Wool Flannel Utility Overshirt",
        price: 36000,
        compareAtPrice: 42000,
        sku: "KLB-MSHRT-003",
        description: "Brushed Italian flannel with dual chest flap pockets and cupro-lined yoke for effortless layering.",
        images: ["https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Charcoal Melange", "Camel Tan"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Normandy Pure Linen Band-Collar Shirt",
        price: 19500,
        compareAtPrice: 23000,
        sku: "KLB-MSHRT-004",
        description: "Garment-washed French flax linen designed with a relaxed mandarin collar and side gussets.",
        images: ["https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1598032895398-5935f8d68f6b?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Natural Linen", "Sage Green"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Poplin Pleated-Bib Tuxedo Shirt",
        price: 26000,
        compareAtPrice: 31000,
        sku: "KLB-MSHRT-005",
        description: "Formal wingtip collar with marcella pique bib front made specifically for evening black-tie attire.",
        images: ["https://images.unsplash.com/photo-1598032895398-5935f8d68f6b?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1563630423918-b58f07336ac9?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Stark White"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Nappa Leather Trim Suede Overshirt",
        price: 74000,
        compareAtPrice: 85000,
        sku: "KLB-MSHRT-006",
        description: "Supple kidskin suede shirt-jacket adorned with nappa leather collar underside and horn snaps.",
        images: ["https://images.unsplash.com/photo-1563630423918-b58f07336ac9?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Tobacco Tan", "Midnight Black"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Jacquard Monogram Silk Camp-Collar Shirt",
        price: 32000,
        compareAtPrice: 37000,
        sku: "KLB-MSHRT-007",
        description: "Cuban camp collar in 100% silk twill with subtle all-over tonal KLUB Atelier monogram weave.",
        images: ["https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Champagne Gold", "Obsidian"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Heavy Cashmere-Blend Shacket",
        price: 45000,
        compareAtPrice: 52000,
        sku: "KLB-MSHRT-008",
        description: "Double-face double-weave cashmere and wool blend with clean interior seams and boxy silhouette.",
        images: ["https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1589310243389-96a5483213a8?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Navy Melange", "Dark Moss"],
        sizes: ["M", "L", "XL"]
      },
      {
        title: "Selvedge Chambray Tailored Shirt",
        price: 18500,
        compareAtPrice: 22000,
        sku: "KLB-MSHRT-009",
        description: "Woven on vintage shuttle looms in Okayama using premium Supima cotton yarn and chainstitch runoffs.",
        images: ["https://images.unsplash.com/photo-1589310243389-96a5483213a8?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Indigo Chambray"],
        sizes: ["S", "M", "L", "XL"]
      },
      {
        title: "Pinstripe Cotton-Silk Business Shirt",
        price: 21500,
        compareAtPrice: 25000,
        sku: "KLB-MSHRT-010",
        description: "Subtle micro-pinstripe in an ultra-fine 140s two-fold cotton-silk blend with cutaway collar.",
        images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Sky Blue Stripe", "French Grey"],
        sizes: ["M", "L", "XL"]
      }
    ]
  },

  // 6. Women's Haute Couture Dresses & Gowns (10 products)
  {
    categorySlug: "womens-dresses-gowns",
    gender: "women",
    items: [
      {
        title: "L’Atelier Obsidian Velvet Evening Gown",
        price: 88000,
        compareAtPrice: 98000,
        sku: "KLB-WDRS-001",
        description: "Floor-sweeping structured velvet gown with architectural sweetheart neckline and thigh-high slit.",
        images: ["https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Ruby Crimson"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Bias-Cut Pure Silk Charmeuse Slip Gown",
        price: 52000,
        compareAtPrice: 59000,
        sku: "KLB-WDRS-002",
        description: "Fluid 25 momme heavyweight silk charmeuse cut on the bias to drape effortlessly along natural curves.",
        images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Champagne Ivory", "Midnight Navy"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Corseted Silk Taffeta Ballgown",
        price: 145000,
        compareAtPrice: 165000,
        sku: "KLB-WDRS-003",
        description: "Internal boned corset structure overlaid with pleated Lyon silk taffeta and dramatic flared skirt.",
        images: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Emerald Green", "Noir Black"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Pleated Organza High-Low Cocktail Dress",
        price: 64000,
        compareAtPrice: 72000,
        sku: "KLB-WDRS-004",
        description: "Sunray knife-pleated sheer silk organza with sculpted waistline and tonal satin lining.",
        images: ["https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Rose Quartz", "Black Onyx"],
        sizes: ["XS", "S", "M"]
      },
      {
        title: "Asymmetrical One-Shoulder Crepe Column Gown",
        price: 74000,
        compareAtPrice: 84000,
        sku: "KLB-WDRS-005",
        description: "Minimalist Italian cady silk crepe with dramatic single cape sleeve and concealed zip closure.",
        images: ["https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Pearl White", "Obsidian Black"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Draped Goddess Satin Midi Dress",
        price: 46000,
        compareAtPrice: 52000,
        sku: "KLB-WDRS-006",
        description: "Greek-inspired hand-draped fluid satin with twisted halter neckline and cascading open back.",
        images: ["https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Golden Honey", "Midnight Jade"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Structured Tuxedo Mini Dress with Silk Lapels",
        price: 58000,
        compareAtPrice: 66000,
        sku: "KLB-WDRS-007",
        description: "Bespoke virgin wool tuxedo cut into a sharp double-breasted mini dress with satin covered buttons.",
        images: ["https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Pure Ivory"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Tiered Chantilly Lace Gala Gown",
        price: 125000,
        compareAtPrice: 140000,
        sku: "KLB-WDRS-008",
        description: "Hand-applied French Chantilly lace across a diaphanous tiered tulle skirt and illusion bodice.",
        images: ["https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Vintage Noir", "Nude Blush"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Backless Velvet Mermaid Gown",
        price: 94000,
        compareAtPrice: 108000,
        sku: "KLB-WDRS-009",
        description: "Sculpted mermaid silhouette that flares gracefully at the knees with plunging low back.",
        images: ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Royal Sapphire", "Deep Onyx"],
        sizes: ["XS", "S", "M"]
      },
      {
        title: "Pleated Metallic Silk Lamé Evening Dress",
        price: 82000,
        compareAtPrice: 92000,
        sku: "KLB-WDRS-010",
        description: "Luminous gold-thread silk lamé with fine accordion pleating that catches light with every step.",
        images: ["https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Liquid Gold", "Silver Moon"],
        sizes: ["S", "M", "L"]
      }
    ]
  },

  // 7. Women's Cashmere Knits & Cardigans (10 products)
  {
    categorySlug: "womens-cashmere-knits",
    gender: "women",
    items: [
      {
        title: "L’Atelier Oversized Cashmere Turtleneck",
        price: 36000,
        compareAtPrice: 42000,
        sku: "KLB-WKNIT-001",
        description: "Ultra-plush 100% cashmere with relaxed drop shoulders, thick ribbed neckline, and side slits.",
        images: ["https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Oatmeal Cream", "Charcoal Melange", "Camel"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Belted Cashmere Cocoon Cardigan",
        price: 49000,
        compareAtPrice: 58000,
        sku: "KLB-WKNIT-002",
        description: "Longline wrap cardigan crafted in heavy 4-ply cashmere with detachable knit belt and patch pockets.",
        images: ["https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Warm Biscuit", "Heather Grey"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Fine Silk-Cashmere Ribbed Crewneck",
        price: 26500,
        compareAtPrice: 31000,
        sku: "KLB-WKNIT-003",
        description: "Featherweight fitted ribbed sweater spun from 70% silk and 30% fine Mongolian cashmere.",
        images: ["https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Noir Black", "Alabaster White"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Chunky Fisherman Cable Knit Jumper",
        price: 38000,
        compareAtPrice: 44000,
        sku: "KLB-WKNIT-004",
        description: "Intricate rope cabling knit with un-dyed virgin alpaca and organic wool yarns.",
        images: ["https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Natural Ecru", "Moss Olive"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Fluffy Mohair-Silk Cloud Cardigan",
        price: 34000,
        compareAtPrice: 39000,
        sku: "KLB-WKNIT-005",
        description: "Ethereal brushed kid mohair and mulberry silk knit with vintage mother-of-pearl buttons.",
        images: ["https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Pastel Lilac", "Ivory Frost"],
        sizes: ["XS", "S", "M"]
      },
      {
        title: "Draped Off-Shoulder Cashmere Sweater",
        price: 32000,
        compareAtPrice: 37000,
        sku: "KLB-WKNIT-006",
        description: "Wide boat neckline designed to fall elegantly off one shoulder for effortless cocktail layering.",
        images: ["https://images.unsplash.com/photo-1584273143981-41c073dfe8f8?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Camel"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Cashmere Cropped Polo Knit",
        price: 24000,
        compareAtPrice: 28000,
        sku: "KLB-WKNIT-007",
        description: "Modern cropped silhouette with knit collar and deep V-neckline crafted in pure cashmere.",
        images: ["https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Stone Grey", "Navy Blue"],
        sizes: ["XS", "S", "M"]
      },
      {
        title: "Cashmere-Silk Ribbed Maxi Dress",
        price: 58000,
        compareAtPrice: 68000,
        sku: "KLB-WKNIT-008",
        description: "Floor-length fine knit column dress that skims the silhouette with warmth and lightness.",
        images: ["https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Espresso", "Black Noir"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "V-Neck Cashmere Tunic with Side Ties",
        price: 39000,
        compareAtPrice: 45000,
        sku: "KLB-WKNIT-009",
        description: "Relaxed tunic length with adjustable side silk ties and deeply ribbed hemline.",
        images: ["https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Sandstone", "Charcoal"],
        sizes: ["M", "L"]
      },
      {
        title: "Two-Tone Intarsia Cashmere Wrap",
        price: 44000,
        compareAtPrice: 51000,
        sku: "KLB-WKNIT-010",
        description: "Generous reversible travel wrap crafted in contrasting double-face camel and ivory cashmere.",
        images: ["https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Camel & Ivory"],
        sizes: ["One Size"]
      }
    ]
  },

  // 8. Women's Tailored Blazers & Trench Coats (10 products)
  {
    categorySlug: "womens-blazers-coats",
    gender: "women",
    items: [
      {
        title: "L’Atelier Hourglass Tailored Wool Blazer",
        price: 64000,
        compareAtPrice: 74000,
        sku: "KLB-WBLZ-001",
        description: "Signature sculpted hourglass waistline with sharp architectural shoulders and peaked lapels.",
        images: ["https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Ivory Cream"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Double-Faced Cashmere Belted Trench Coat",
        price: 95000,
        compareAtPrice: 110000,
        sku: "KLB-WBLZ-002",
        description: "Hand-stitched double-faced Italian cashmere trench with wide storm flap and horn-buckled belt.",
        images: ["https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Camel Tan", "Slate Grey"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Oversized Boyfriend Blazer in Italian Gabardine",
        price: 52000,
        compareAtPrice: 59000,
        sku: "KLB-WBLZ-003",
        description: "Relaxed masculine tailoring adapted for a contemporary nonchalant feminine silhouette.",
        images: ["https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Navy Blue", "Houndstooth Check"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Satin Lapel Tuxedo Blazer with Silk Belt",
        price: 68000,
        compareAtPrice: 78000,
        sku: "KLB-WBLZ-004",
        description: "Lustrous silk satin shawl lapels atop heavy virgin wool barathea with removable kimono tie belt.",
        images: ["https://images.unsplash.com/photo-1548883354-7622d03aca27?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Black Noir", "Pure White"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Leather Longline Trench Coat in Calfskin",
        price: 128000,
        compareAtPrice: 145000,
        sku: "KLB-WBLZ-005",
        description: "Crafted from buttery Tuscan calfskin leather with double storm flaps and polished palladium hardware.",
        images: ["https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Dark Espresso", "Jet Black"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Wool-Silk Cape Jacket with Slit Sleeves",
        price: 59000,
        compareAtPrice: 67000,
        sku: "KLB-WBLZ-006",
        description: "Dramatic capelet construction with arm slits tailored in structured wool-silk mikado.",
        images: ["https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Ivory Cream", "Midnight Blue"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Highland Houndstooth Double-Breasted Jacket",
        price: 61000,
        compareAtPrice: 69000,
        sku: "KLB-WBLZ-007",
        description: "Micro-houndstooth check woven in Scotland with velvet collar insert and flapped jet pockets.",
        images: ["https://images.unsplash.com/photo-1488161628813-04466f872be2?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Black & White Houndstooth"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Cropped Structured Spencer Jacket",
        price: 48000,
        compareAtPrice: 55000,
        sku: "KLB-WBLZ-008",
        description: "Regency-inspired waist-skimming jacket with peak lapels, tailored to pair with high-waist trousers.",
        images: ["https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Matte Black", "Ruby Red"],
        sizes: ["XS", "S", "M"]
      },
      {
        title: "Water-Repellent Silk Gabardine Raincoat",
        price: 56000,
        compareAtPrice: 64000,
        sku: "KLB-WBLZ-009",
        description: "Featherlight iridescent silk-cotton gabardine with concealed hood and drawstring cinched waist.",
        images: ["https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Bronze Olive", "Silver Ash"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Teddy Shearling Cocoon Overcoat",
        price: 112000,
        compareAtPrice: 130000,
        sku: "KLB-WBLZ-010",
        description: "Fluffy plush curly lamb shearling with deep notched lapels and horn button closure.",
        images: ["https://images.unsplash.com/photo-1520975954732-35dd22299614?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Caramel Honey", "Chalk White"],
        sizes: ["S", "M", "L"]
      }
    ]
  },

  // 9. Women's Silk Blouses & Tops (10 products)
  {
    categorySlug: "womens-silk-blouses",
    gender: "women",
    items: [
      {
        title: "L’Atelier Lavallière Pussy-Bow Silk Blouse",
        price: 34000,
        compareAtPrice: 39000,
        sku: "KLB-WBLS-001",
        description: "Iconic 100% silk georgette blouse with an elongated cascading neck bow and puffed shoulders.",
        images: ["https://images.unsplash.com/photo-1598032895398-5935f8d68f6b?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Ivory Pearl", "Noir Black", "Burgundy"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Draped Cowl-Neck Silk Satin Camisole",
        price: 22000,
        compareAtPrice: 26000,
        sku: "KLB-WBLS-002",
        description: "Heavyweight 22 momme silk satin camisole with graceful cowl neckline and adjustable rouleau straps.",
        images: ["https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Champagne", "Midnight Emerald"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Tailored Silk Poplin Button-Down Shirt",
        price: 28000,
        compareAtPrice: 33000,
        sku: "KLB-WBLS-003",
        description: "Crisp structured silk-cotton poplin shirt with elongated French cuffs and mother-of-pearl buttons.",
        images: ["https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Crisp White", "Sky Blue"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Asymmetrical Draped Silk Jersey Top",
        price: 26000,
        compareAtPrice: 30000,
        sku: "KLB-WBLS-004",
        description: "Fluid silk jersey top with side ruched gathering and one-shoulder architectural silhouette.",
        images: ["https://images.unsplash.com/photo-1502716119720-b23a93e5fe1b?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Black Onyx", "Bronze Tan"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Sheer Organza High-Collar Blouse",
        price: 32000,
        compareAtPrice: 38000,
        sku: "KLB-WBLS-005",
        description: "Voluminous sheer silk organza blouse featuring high Victorian collar and separate silk camisole.",
        images: ["https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Smoky Charcoal", "Pure White"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Silk Crepe Wrap Blouse with Peplum Waist",
        price: 29500,
        compareAtPrice: 35000,
        sku: "KLB-WBLS-006",
        description: "Flattering wrap construction with side sash tie and gentle fluting over hips.",
        images: ["https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Midnight Blue", "Rose Gold"],
        sizes: ["XS", "S", "M", "L"]
      },
      {
        title: "Pleated Bib Tuxedo Blouse with Pearl Studs",
        price: 36000,
        compareAtPrice: 42000,
        sku: "KLB-WBLS-007",
        description: "Accordion pleated chest panel adorned with removable cultured freshwater pearl studs.",
        images: ["https://images.unsplash.com/photo-1621072156002-e2fccdc0b176?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1563630423918-b58f07336ac9?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Alabaster White"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Silk Velvet Sleeveless Mockneck Top",
        price: 24000,
        compareAtPrice: 28000,
        sku: "KLB-WBLS-008",
        description: "Plush silk-blend velvet with invisible back zipper and close-to-body tailored silhouette.",
        images: ["https://images.unsplash.com/photo-1563630423918-b58f07336ac9?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Deep Plum", "Obsidian"],
        sizes: ["XS", "S", "M"]
      },
      {
        title: "French Lace Yoke Silk Chiffon Shirt",
        price: 39000,
        compareAtPrice: 46000,
        sku: "KLB-WBLS-009",
        description: "Intricate floral French lace inset across shoulder yoke with billowing blouson sleeves.",
        images: ["https://images.unsplash.com/photo-1607345366928-199ea26cfe3e?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1589310243389-96a5483213a8?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Noir Lace", "Ivory Lace"],
        sizes: ["S", "M", "L"]
      },
      {
        title: "Backless Halter Silk Charmeuse Top",
        price: 25000,
        compareAtPrice: 29000,
        sku: "KLB-WBLS-010",
        description: "Sleek high halter collar fastening at nape with dramatic open back and draped hem.",
        images: ["https://images.unsplash.com/photo-1589310243389-96a5483213a8?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1598032895398-5935f8d68f6b?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Liquid Gold", "Black Satin"],
        sizes: ["XS", "S", "M"]
      }
    ]
  },

  // 10. Women's Designer Handbags & Leather Goods (10 products)
  {
    categorySlug: "womens-handbags-leather",
    gender: "women",
    items: [
      {
        title: "L’Atelier Monogram Flap Bag in Box Calfskin",
        price: 72000,
        compareAtPrice: 84000,
        sku: "KLB-WBAG-001",
        description: "Rigid structured box calf leather bag with hand-polished 24k gold-plated turn-lock clasp.",
        images: ["https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Obsidian Black", "Cognac Brown"],
        sizes: ["Medium (24cm)"]
      },
      {
        title: "Tuscan Leather Structured Top-Handle Bag",
        price: 68000,
        compareAtPrice: 79000,
        sku: "KLB-WBAG-002",
        description: "Handcrafted in Florence using vegetable-tanned full-grain calf leather with detachable shoulder strap.",
        images: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Espresso Brown", "Bordeaux Red"],
        sizes: ["Classic (28cm)"]
      },
      {
        title: "Quilted Lambskin Diamond Chain Shoulder Bag",
        price: 85000,
        compareAtPrice: 98000,
        sku: "KLB-WBAG-003",
        description: "Butter-soft French lambskin with diamond quilting and palladium gourmette chain shoulder strap.",
        images: ["https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Jet Black", "Ivory Cream"],
        sizes: ["Small (20cm)"]
      },
      {
        title: "Architectural Baguette Shoulder Bag",
        price: 54000,
        compareAtPrice: 62000,
        sku: "KLB-WBAG-004",
        description: "Streamlined 90s silhouette with sculpted curved base and magnetic envelope closure.",
        images: ["https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Pistachio Green", "Noir Black"],
        sizes: ["Baguette (26cm)"]
      },
      {
        title: "Palermo Pebbled Leather Day Tote",
        price: 62000,
        compareAtPrice: 72000,
        sku: "KLB-WBAG-005",
        description: "Spacious luxury work tote crafted from scratch-resistant pebbled leather with bonded suede interior.",
        images: ["https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Taupe Grey", "Black"],
        sizes: ["Large (36cm)"]
      },
      {
        title: "Evening Minaudière Box Clutch with Crystal Clasp",
        price: 48000,
        compareAtPrice: 56000,
        sku: "KLB-WBAG-006",
        description: "Hard-case evening clutch in hammered gold-finish brass with faceted smoky quartz crystal push clasp.",
        images: ["https://images.unsplash.com/photo-1575032617751-6ddec2089882?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Polished Gold", "Onyx Black"],
        sizes: ["Petite (18cm)"]
      },
      {
        title: "Saddle Crossbody Bag with Contrast Stitching",
        price: 56000,
        compareAtPrice: 65000,
        sku: "KLB-WBAG-007",
        description: "Equestrian curve silhouette featuring white wax-thread hand stitching and stirrup buckle.",
        images: ["https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Chestnut Brown", "Forest Green"],
        sizes: ["Medium (22cm)"]
      },
      {
        title: "Slouchy Nappa Leather Ruched Pouch",
        price: 49000,
        compareAtPrice: 57000,
        sku: "KLB-WBAG-008",
        description: "Cloud-like soft ruched nappa leather clutch with magnetic frame closure and slim shoulder cord.",
        images: ["https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Butter Cream", "Jet Black"],
        sizes: ["Standard (30cm)"]
      },
      {
        title: "Mini Cylinder Vanity Case Bag",
        price: 42000,
        compareAtPrice: 48000,
        sku: "KLB-WBAG-009",
        description: "Cylindrical structured leather vanity box with top zip closure, interior mirror, and chain strap.",
        images: ["https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Cherry Red", "Black Gold"],
        sizes: ["Mini (16cm)"]
      },
      {
        title: "Atelier Exotic-Embossed Croc Leather Handbag",
        price: 98000,
        compareAtPrice: 115000,
        sku: "KLB-WBAG-010",
        description: "Glossy croc-embossed Italian calfskin with brushed brass hardware and key bell clochette.",
        images: ["https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80", "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1000&q=80"],
        colors: ["Glossy Noir", "Emerald Croc"],
        sizes: ["Classic (30cm)"]
      }
    ]
  }
];

async function seedCatalog() {
  console.log('--- STARTING LUXURY CATALOG SEEDING (100 REAL PRODUCTS) ---');
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Insert / Upsert 10 Categories
    const categoryMap = {}; // slug -> id

    for (const cat of categories) {
      const [existing] = await connection.execute(
        'SELECT id FROM categories WHERE slug = ? LIMIT 1',
        [cat.slug]
      );

      let catId;
      if (existing && existing.length > 0) {
        catId = existing[0].id;
        await connection.execute(
          'UPDATE categories SET name = ?, description = ?, image_url = ?, is_active = 1 WHERE id = ?',
          [cat.name, cat.description, cat.imageUrl, catId]
        );
      } else {
        const [res] = await connection.execute(
          'INSERT INTO categories (name, slug, description, image_url, is_active) VALUES (?, ?, ?, ?, 1)',
          [cat.name, cat.slug, cat.description, cat.imageUrl]
        );
        catId = res.insertId;
      }
      categoryMap[cat.slug] = catId;
      console.log(`✔ Category ready: ${cat.name} (ID: ${catId})`);
    }

    // 2. Insert Products, Images, and Variants
    let totalInsertedProducts = 0;
    let totalInsertedImages = 0;
    let totalInsertedVariants = 0;

    for (const group of productsData) {
      const catId = categoryMap[group.categorySlug];
      if (!catId) continue;

      for (const item of group.items) {
        const slug = makeSlug(item.title);

        // Check if product with slug or sku exists
        const [existingProd] = await connection.execute(
          'SELECT id FROM products WHERE slug = ? OR sku = ? LIMIT 1',
          [slug, item.sku]
        );

        let productId;
        const isFeatured = Math.random() > 0.4 ? 1 : 0;
        const isDrop = Math.random() > 0.6 ? 1 : 0;
        const initialStock = Math.floor(Math.random() * 25) + 10; // 10 to 35 units

        if (existingProd && existingProd.length > 0) {
          productId = existingProd[0].id;
          await connection.execute(
            `UPDATE products SET
              category_id = ?, title = ?, description = ?, price = ?,
              compare_at_price = ?, gender = ?, is_featured = ?, is_drop = ?, stock_quantity = ?
             WHERE id = ?`,
            [
              catId,
              item.title,
              item.description,
              item.price,
              item.compareAtPrice,
              group.gender,
              isFeatured,
              isDrop,
              initialStock,
              productId,
            ]
          );
        } else {
          const [res] = await connection.execute(
            `INSERT INTO products (
              category_id, title, slug, description, price, compare_at_price,
              sku, gender, is_featured, is_drop, stock_quantity
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              catId,
              item.title,
              slug,
              item.description,
              item.price,
              item.compareAtPrice,
              item.sku,
              group.gender,
              isFeatured,
              isDrop,
              initialStock,
            ]
          );
          productId = res.insertId;
          totalInsertedProducts++;
        }

        // Delete old images & variants to re-seed cleanly
        await connection.execute('DELETE FROM product_images WHERE product_id = ?', [productId]);
        await connection.execute('DELETE FROM product_variants WHERE product_id = ?', [productId]);

        // Insert Images
        for (let i = 0; i < item.images.length; i++) {
          await connection.execute(
            'INSERT INTO product_images (product_id, image_url, is_thumbnail, sort_order) VALUES (?, ?, ?, ?)',
            [productId, item.images[i], i === 0 ? 1 : 0, i]
          );
          totalInsertedImages++;
        }

        // Determine garment attributes based on category
        let defaultCollar = 'Spread Collar';
        let defaultSleeve = 'Long Sleeve';
        let defaultFit = 'Tailored Regular';
        let defaultFabric = '100% Virgin Wool';

        if (group.categorySlug.includes('suits')) {
          defaultCollar = 'Peak Lapel';
          defaultSleeve = 'Full Sleeve with Functional Buttons';
          defaultFit = 'Bespoke Tailored Fit';
          defaultFabric = 'Super 150s Wool & Mulberry Silk';
        } else if (group.categorySlug.includes('coats')) {
          defaultCollar = 'Wide Notch Collar';
          defaultSleeve = 'Raglan Long Sleeve';
          defaultFit = 'Structured Overcoat Fit';
          defaultFabric = 'Double-Faced Italian Cashmere';
        } else if (group.categorySlug.includes('knitwear') || group.categorySlug.includes('cashmere-knits')) {
          defaultCollar = 'Ribbed Mockneck';
          defaultSleeve = 'Long Sleeve with Ribbed Cuffs';
          defaultFit = 'Classic Regular Fit';
          defaultFabric = '100% Mongolian Cashmere';
        } else if (group.categorySlug.includes('streetwear')) {
          defaultCollar = 'Double-Layered Hood';
          defaultSleeve = 'Dropped-Shoulder Long Sleeve';
          defaultFit = 'Oversized Boxy Fit';
          defaultFabric = '550 GSM Loopback Cotton';
        } else if (group.categorySlug.includes('shirts') || group.categorySlug.includes('silk-blouses')) {
          defaultCollar = 'Spread Collar';
          defaultSleeve = 'French Cuffed Long Sleeve';
          defaultFit = 'Tailored Slim Fit';
          defaultFabric = '100% Mulberry Silk Crepe';
        } else if (group.categorySlug.includes('dresses')) {
          defaultCollar = 'Sweetheart / Halter';
          defaultSleeve = 'Sleeveless / Cape Sleeve';
          defaultFit = 'Sculpted Mermaid Silhouette';
          defaultFabric = 'Italian Silk Velvet & Taffeta';
        } else if (group.categorySlug.includes('handbags')) {
          defaultCollar = null;
          defaultSleeve = null;
          defaultFit = 'Structured Frame';
          defaultFabric = 'Full-Grain Tuscan Calfskin';
        }

        // Insert Variants (Sizes x Colors) with Full Garment Matrix
        for (const color of item.colors) {
          for (const size of item.sizes) {
            const variantStock = Math.floor(Math.random() * 8) + 2; // 2 to 9 units per size/color
            const cleanSize = ['XS', 'S', 'M', 'L', 'XL', 'XXL'].includes(size) ? size : 'M';
            const variantSku = `${item.sku}-${cleanSize}-${color.substring(0, 3).toUpperCase()}`;

            await connection.execute(
              `INSERT INTO product_variants (
                product_id, size, color, collar, sleeve, fit, fabric, sku, price_adjustment, stock_quantity
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                productId,
                cleanSize,
                color,
                defaultCollar,
                defaultSleeve,
                defaultFit,
                defaultFabric,
                variantSku,
                0.00,
                variantStock,
              ]
            );
            totalInsertedVariants++;
          }
        }
      }
    }


    await connection.commit();
    console.log('----------------------------------------------------');
    console.log(`🎉 LUXURY CATALOG SEEDED SUCCESSFULLY!`);
    console.log(`✔ Categories Ready: ${categories.length} (5 Men's, 5 Women's)`);
    console.log(`✔ Products Processed: 100 total products (10 per collection)`);
    console.log(`✔ Product Images Created: ${totalInsertedImages}`);
    console.log(`✔ Product Variants Matrix Created: ${totalInsertedVariants}`);
    console.log('----------------------------------------------------');
  } catch (error) {
    await connection.rollback();
    console.error('❌ Seeding failed, rolled back:', error);
    throw error;
  } finally {
    connection.release();
    process.exit(0);
  }
}

seedCatalog().catch((err) => {
  console.error(err);
  process.exit(1);
});

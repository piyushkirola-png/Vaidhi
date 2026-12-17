require("dotenv").config();

const bcrypt = require("bcrypt");
const { query, queryOne, pool } = require("./src/config/database");

const categories = [
  {
    name: "Classic Roasted",
    slug: "classic-roasted",
    description: "Pure, gently roasted makhana in its most elegant form.",
    image: "/images/categories/ClassicRoasted.jpg",
    sortOrder: 1,
  },
  {
    name: "Tea",
    slug: "tea",
    description: "Refreshing aromas and premium tea for every moment.",
    image: "/images/categories/Tea.webp",
    sortOrder: 2,
  },
  {
    name: "Coffee",
    slug: "coffee",
    description: "Rich aroma and bold flavour in every sip.",
    image: "/images/categories/Coffee.webp",
    sortOrder: 3,
  },
  {
    name: "Combos & Gifting",
    slug: "combos",
    description: "Curated assortments for every occasion.",
    image: "/images/categories/CombosGifting.jpg",
    sortOrder: 4,
  },
];

const catalog = [
  [
    "Royal Classic Roasted Makhana",
    "royal-classic-roasted-makhana",
    "classic-roasted",
    "/images/seed/classic.jpg",
    "250 g",
    249,
    199,
    120,
    1,
    1,
    "Slow-roasted in small batches with a touch of ghee and rock salt.",
    "Phool makhana (fox nuts), A2 ghee, Himalayan pink salt.",
    "Our signature makhana is handpicked from the lotus ponds of VAIDHI ENTERPRISES and gently roasted in small batches. Every pearl is light, crisp and naturally low in calories.",
  ],
  [
    "Peri Peri Punch Makhana",
    "peri-peri-punch-makhana",
    "flavoured",
    "/images/seed/peri-peri.jpg",
    "200 g",
    269,
    219,
    85,
    1,
    1,
    "A fiery, tangy peri peri dust over perfectly crunchy makhana.",
    "Phool makhana, peri peri seasoning, tomato powder, chilli, sea salt, sunflower oil.",
    "Bold, bright and irresistibly crunchy. We coat premium makhana with a zesty peri peri blend inspired by Indo-Portuguese flavours.",
  ],
  [
    "Himalayan Pink Salt Makhana",
    "himalayan-pink-salt-makhana",
    "classic-roasted",
    "/images/seed/himalayan-pink.jpg",
    "200 g",
    279,
    229,
    95,
    1,
    0,
    "Clean, mineral-rich pink salt meets delicate roasted lotus seeds.",
    "Phool makhana, Himalayan pink salt, cold-pressed olive oil.",
    "A minimalist recipe that lets the ingredient shine. Roasted to a delicate crunch and finished with mineral-rich Himalayan pink salt.",
  ],
  [
    "Jaggery Caramel Crunch Makhana",
    "jaggery-caramel-crunch-makhana",
    "premium",
    "/images/seed/caramel.jpg",
    "180 g",
    299,
    249,
    60,
    1,
    1,
    "Golden jaggery caramel glaze with a clean, deep sweetness.",
    "Phool makhana, organic jaggery, A2 ghee, cardamom, roasted sesame.",
    "A luxurious sweet-meets-crunch experience made with unrefined jaggery instead of white sugar.",
  ],
  [
    "Cream & Onion Cloud Makhana",
    "cream-and-onion-cloud-makhana",
    "flavoured",
    "/images/seed/onion.jpg",
    "200 g",
    269,
    219,
    75,
    0,
    1,
    "Creamy, savoury onion and herb seasoning in every airy bite.",
    "Phool makhana, onion powder, milk solids, herbs, black pepper, sea salt.",
    "Comforting, creamy and gently savoury. Our cream and onion makhana delivers classic flavour with a light lotus seed crunch.",
  ],
  [
    "Imperial White Gold Makhana",
    "imperial-white-gold-makhana",
    "premium",
    "/images/seed/white-gold-makhana.jpg",
    "500 g",
    549,
    449,
    45,
    1,
    0,
    "Our largest, whitest Suta-grade pearls, hand-sorted for gifting.",
    "Premium Suta-grade phool makhana, A2 ghee, rock salt.",
    "Only the top 5% of our harvest earns the Imperial grade. Extra-large ivory-white pearls are hand-sorted and slow-roasted.",
  ],
  [
    "VAIDHI ENTERPRISES Discovery Combo",
    "vaidhi-enterprises-discovery-combo",
    "combos",
    "/images/seed/peri-peri-combo.jpg",
    "3 × 100 g",
    399,
    329,
    55,
    0,
    0,
    "Classic, Peri Peri and Pink Salt — the perfect tasting trio.",
    "Three assorted packs of roasted makhana with natural seasonings.",
    "The VAIDHI ENTERPRISES Discovery Combo brings our classic, peri peri and Himalayan pink salt flavours together.",
  ],
  [
    "Family Feast Roasted Makhana",
    "family-feast-roasted-makhana",
    "combos",
    "/images/seed/himalayan.jpg",
    "500 g",
    599,
    479,
    70,
    0,
    1,
    "A generous sharing pouch of our bestselling lightly salted makhana.",
    "Phool makhana, A2 ghee, Himalayan pink salt.",
    "Our family feast pouch is filled with the same small-batch roasted makhana as our classic tin, at our best value yet.",
  ],
];

const DEFAULT_DIMS = { length_cm: 20, width_cm: 15, height_cm: 10 };

function parseWeightKg(weightStr) {
  const m = String(weightStr || "").match(/([\d.]+)\s*(kg|g)?/i);
  if (!m) return null;
  const value = Number(m[1]);
  const unit = (m[2] || "g").toLowerCase();
  return unit === "kg" ? value : value / 1000;
}

const PRODUCT_CARE_INSTRUCTIONS =
  "Store in a cool, dry place away from direct sunlight. Reseal the pouch tightly after opening and consume within 15 days for the best crunch. Use a dry spoon.";

const settings = [
  ["store_name", "VAIDHI ENTERPRISES Makhana Co."],
  ["support_email", "enterprisesvaidhi@gmail.com"],
  ["support_phone", "+91 9470432601"],
  ["free_shipping_threshold", "499"],
  ["announcement", "Complimentary shipping above ₹499"],
  ["store_address", "E/310 Naharpur Road, Gurugram"],
];

async function seedAdmin() {
  const existing = await queryOne(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    ["admin@vaidhi.in"],
  );
  if (existing) {
    console.log("• Admin already exists — skipped.");
    return;
  }
  const passwordHash = await bcrypt.hash("Admin@123", 12);
  await query(
    `INSERT INTO users (name, email, password_hash, role, phone, is_active)
     VALUES (?, ?, ?, 'admin', ?, 1)`,
    ["Admin", "admin@vaidhi.in", passwordHash, "9999999999"],
  );
  console.log("• Default admin created: admin@vaidhi.in / Admin@123");
}

async function seedCategories() {
  for (const category of categories) {
    await query(
      `INSERT INTO categories (name, slug, description, image, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE
         name = VALUES(name),
         description = VALUES(description),
         image = VALUES(image),
         sort_order = VALUES(sort_order)`,
      [
        category.name,
        category.slug,
        category.description,
        category.image,
        category.sortOrder,
      ],
    );
  }
  console.log(`• Categories ensured (${categories.length}).`);
}

async function seedProducts() {
  const countRow = await queryOne("SELECT COUNT(*) AS count FROM products");
  if (Number(countRow.count) > 0) {
    console.log("• Products already present — skipped.");
    return;
  }

  const categoryRows = await query("SELECT id, slug FROM categories");
  const categoryMap = new Map(categoryRows.map((row) => [row.slug, row.id]));

  for (const item of catalog) {
    const [
      name,
      slug,
      categorySlug,
      image,
      weight,
      price,
      discountPrice,
      stock,
      isFeatured,
      isBestSelling,
      shortDescription,
      ingredients,
      description,
    ] = item;

    await query(
      `INSERT INTO products (
        category_id, name, slug, image, weight, price, discount_price, expiry_date,
        short_description, ingredients, description, care_instructions, stock,
        is_featured, is_best_selling, is_active, rating, review_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, '2027-06-30', ?, ?, ?, ?, ?, ?, ?, 1, 4.7, 24)`,
      [
        categoryMap.get(categorySlug) || null,
        name,
        slug,
        image,
        weight,
        price,
        discountPrice,
        shortDescription,
        ingredients,
        description,
        PRODUCT_CARE_INSTRUCTIONS,
        stock,
        isFeatured,
        isBestSelling,
      ],
    );
  }
  console.log(`• Product catalog created (${catalog.length}).`);
}

async function seedCoupons() {
  await query(
    `INSERT INTO coupons (
       code, description, discount_type, discount_value, min_order_amount,
       max_discount, usage_limit, is_active
     ) VALUES (
       'WELCOME10',
       '10% off your first order (up to ₹150)',
       'percentage', 10, 299, 150, 1000, 1
     )
     ON DUPLICATE KEY UPDATE description = VALUES(description)`,
  );
  console.log("• Coupon WELCOME10 ensured.");
}

async function seedSettings() {
  for (const [key, value] of settings) {
    await query(
      "INSERT IGNORE INTO settings (setting_key, setting_value) VALUES (?, ?)",
      [key, value],
    );
  }
  console.log(`• Settings ensured (${settings.length}).`);
}

async function runSeed({ closePool = false } = {}) {
  console.log("→ Seeding database:", process.env.MYSQL_DATABASE || "(default)");
  try {
    await seedAdmin();
    await seedCategories();
    await seedProducts();
    await seedCoupons();
    await seedSettings();
    console.log(
      "\n✅ Seed complete: admin, categories, catalog, coupon and settings are ready.",
    );
  } finally {
    if (closePool) await pool.end();
  }
}

if (require.main === module) {
  runSeed({ closePool: true })
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("\n❌ Seed failed:", error);
      process.exit(1);
    });
}

module.exports = { runSeed };

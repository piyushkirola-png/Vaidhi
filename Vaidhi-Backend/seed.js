require("dotenv").config();
const bcrypt = require("bcrypt");
const { query, queryOne, pool } = require("./src/config/database");

const categories = [
  {
    name: "Classic Roasted",
    slug: "classic-roasted",
    description: "Pure, gently roasted makhana in its most elegant form.",
    sortOrder: 1,
  },
  {
    name: "Flavoured",
    slug: "flavoured",
    description: "Bold Indian flavours with a light, airy crunch.",
    sortOrder: 2,
  },
  {
    name: "Premium Reserve",
    slug: "premium",
    description: "Hand-sorted, small-batch and made for gifting.",
    sortOrder: 3,
  },
  {
    name: "Combos & Gifting",
    slug: "combos",
    description: "Curated assortments for every occasion.",
    sortOrder: 4,
  },
];

const catalog = [
  ["Royal Classic Roasted Makhana", "royal-classic-roasted-makhana", "classic-roasted", "/images/product-classic.jpg", "250 g", 249, 199, 120, 1, 1, "Slow-roasted in small batches with a touch of ghee and rock salt.", "Phool makhana (fox nuts), A2 ghee, Himalayan pink salt.", "Our signature makhana is handpicked from the lotus ponds of VAIDHI ENTERPRISES and gently roasted in small batches. Every pearl is light, crisp and naturally low in calories."],
  ["Peri Peri Punch Makhana", "peri-peri-punch-makhana", "flavoured", "/images/product-peri-peri.jpg", "200 g", 269, 219, 85, 1, 1, "A fiery, tangy peri peri dust over perfectly crunchy makhana.", "Phool makhana, peri peri seasoning, tomato powder, chilli, sea salt, sunflower oil.", "Bold, bright and irresistibly crunchy. We coat premium makhana with a zesty peri peri blend inspired by Indo-Portuguese flavours."],
  ["Himalayan Pink Salt Makhana", "himalayan-pink-salt-makhana", "classic-roasted", "/images/product-himalayan.jpg", "200 g", 279, 229, 95, 1, 0, "Clean, mineral-rich pink salt meets delicate roasted lotus seeds.", "Phool makhana, Himalayan pink salt, cold-pressed olive oil.", "A minimalist recipe that lets the ingredient shine. Roasted to a delicate crunch and finished with mineral-rich Himalayan pink salt."],
  ["Jaggery Caramel Crunch Makhana", "jaggery-caramel-crunch-makhana", "premium", "/images/product-caramel.jpg", "180 g", 299, 249, 60, 1, 1, "Golden jaggery caramel glaze with a clean, deep sweetness.", "Phool makhana, organic jaggery, A2 ghee, cardamom, roasted sesame.", "A luxurious sweet-meets-crunch experience made with unrefined jaggery instead of white sugar."],
  ["Cream & Onion Cloud Makhana", "cream-and-onion-cloud-makhana", "flavoured", "/images/product-onion.jpg", "200 g", 269, 219, 75, 0, 1, "Creamy, savoury onion and herb seasoning in every airy bite.", "Phool makhana, onion powder, milk solids, herbs, black pepper, sea salt.", "Comforting, creamy and gently savoury. Our cream and onion makhana delivers classic flavour with a light lotus seed crunch."],
  ["Imperial White Gold Makhana", "imperial-white-gold-makhana", "premium", "/images/product-classic.jpg", "500 g", 549, 449, 45, 1, 0, "Our largest, whitest Suta-grade pearls, hand-sorted for gifting.", "Premium Suta-grade phool makhana, A2 ghee, rock salt.", "Only the top 5% of our harvest earns the Imperial grade. Extra-large ivory-white pearls are hand-sorted and slow-roasted."],
  ["VAIDHI ENTERPRISES Discovery Combo", "VAIDHI ENTERPRISES-discovery-combo", "combos", "/images/product-peri-peri.jpg", "3 × 100 g", 399, 329, 55, 0, 0, "Classic, Peri Peri and Pink Salt — the perfect tasting trio.", "Three assorted packs of roasted makhana with natural seasonings.", "The VAIDHI ENTERPRISES Discovery Combo brings our classic, peri peri and Himalayan pink salt flavours together."],
  ["Family Feast Roasted Makhana", "family-feast-roasted-makhana", "combos", "/images/product-himalayan.jpg", "500 g", 599, 479, 70, 0, 1, "A generous sharing pouch of our bestselling lightly salted makhana.", "Phool makhana, A2 ghee, Himalayan pink salt.", "Our family feast pouch is filled with the same small-batch roasted makhana as our classic tin, at our best value yet."],
];

async function ensureSeedData() {
  const admin = await queryOne("SELECT id FROM users WHERE email = ? LIMIT 1", [
    "admin@gmail.com",
  ]);
  if (!admin) {
    await query(
      "INSERT INTO users (name, email, password_hash, role, phone, is_active) VALUES (?, ?, ?, 'admin', ?, 1)",
      ["Makhana Admin", "admin@gmail.com", await bcrypt.hash("Admin@123", 12), "9999999999"],
    );
    console.log("Default admin created: admin@gmail.com");
  }

  for (const category of categories) {
    await query(
      `INSERT INTO categories (name, slug, description, sort_order, is_active)
       VALUES (?, ?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE name = VALUES(name), description = VALUES(description), sort_order = VALUES(sort_order)`,
      [category.name, category.slug, category.description, category.sortOrder],
    );
  }
  const categoryRows = await query("SELECT id, slug FROM categories");
  const categoryMap = new Map(categoryRows.map((row) => [row.slug, row.id]));

  const count = await queryOne("SELECT COUNT(*) AS count FROM products");
  if (Number(count.count) === 0) {
    for (const item of catalog) {
      await query(
        `INSERT INTO products (
          category_id, name, slug, image, weight, price, discount_price, expiry_date,
          short_description, ingredients, description, care_instructions, stock,
          is_featured, is_best_selling, is_active, rating, review_count
        ) VALUES (?, ?, ?, ?, ?, ?, ?, '2027-06-30', ?, ?, ?, ?, ?, ?, ?, 1, 4.7, 24)`,
        [
          categoryMap.get(item[2]) || null,
          item[0],
          item[1],
          item[3],
          item[4],
          item[5],
          item[6],
          item[10],
          item[11],
          item[12],
          "Store in a cool, dry place away from direct sunlight. Reseal the pouch tightly after opening and consume within 15 days for the best crunch. Use a dry spoon.",
          item[7],
          item[8],
          item[9],
        ],
      );
    }
    console.log("Starter product catalog created.");
  }

  await query(
    `INSERT INTO coupons (
      code, description, discount_type, discount_value, min_order_amount,
      max_discount, usage_limit, is_active
    ) VALUES ('WELCOME10', '10% off your first order (up to ₹150)', 'percentage', 10, 299, 150, 1000, 1)
    ON DUPLICATE KEY UPDATE description = VALUES(description)`,
  );
  const settings = [
    ["store_name", "VAIDHI ENTERPRISES Makhana Co."],
    ["support_email", "enterprisesvaidhi@gmail.com"],
    ["support_phone", "+91 9470432601"],
    ["free_shipping_threshold", "499"],
    ["announcement", "Complimentary shipping above ₹499"],
    ["store_address", "E/310 Naharpur Road, Gurugram"],
  ];
  for (const [key, value] of settings) {
    await query(
      "INSERT IGNORE INTO settings (setting_key, setting_value) VALUES (?, ?)",
      [key, value],
    );
  }
}

async function runSeed() {
  try {
    await ensureSeedData();
    console.log("Seed complete: admin, categories, catalog, coupon and settings are ready.");
  } finally {
    await pool.end();
  }
}

if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("Seed failed:", error);
      process.exit(1);
    });
}

module.exports = { ensureSeedData, runSeed };

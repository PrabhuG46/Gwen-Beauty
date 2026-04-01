require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const advancedProducts = [
  // ─── SKINCARE (20 Products) ───
  
  // CLEANSERS
  {
    name: "Cetaphil Gentle Skin Cleanser",
    description: "Ideal for dry to normal, sensitive skin. Micellar technology removes dirt, makeup and impurities while preserving skin's natural moisture barrier.",
    price: 333, oldPrice: 350, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1556228578-0d85b1a4d571?q=80&w=800"],
    stock: 500, featured: true, discount: 5,
    ingredients: ["Aqua", "Cetyl Alcohol", "Propylene Glycol", "Sodium Lauryl Sulfate", "Stearyl Alcohol"],
    skinType: ["dry", "sensitive", "normal"], concern: ["dryness", "hydration"],
    routine: "cleanser", isSubscriptionAvailable: true
  },
  {
    name: "CeraVe Hydrating Facial Cleanser",
    description: "Non-foaming cleanser with 3 essential ceramides and hyaluronic acid to gently remove dirt and oil while increasing skin hydration.",
    price: 1290, oldPrice: 1500, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1629367305987-1b072c49ee62?q=80&w=800"],
    stock: 120, featured: true, discount: 14,
    ingredients: ["Aqua", "Glycerin", "Cetearyl Alcohol", "Ceramide NP", "Ceramide AP", "Ceramide EOP", "Hyaluronic Acid"],
    skinType: ["dry", "sensitive"], concern: ["dryness", "barrier repair"],
    routine: "cleanser", isSubscriptionAvailable: true
  },
  {
    name: "Neutrogena Deep Clean Facial Cleanser",
    description: "A penetrating and thorough cleanser that improves the look and feel of skin, leaving it soft and fresh with no pore-clogging residue.",
    price: 450, oldPrice: 500, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800"],
    stock: 200, featured: false, discount: 10,
    ingredients: ["Water", "Glycerin", "Sodium Laureth Sulfate", "Salicylic Acid", "Cocamidopropyl Betaine"],
    skinType: ["oily", "combination"], concern: ["acne", "oil control"],
    routine: "cleanser", isSubscriptionAvailable: true
  },
  {
    name: "Bioderma Sensibio H2O Micellar Water",
    description: "Cult-classic micellar water that effectively removes makeup and soothes sensitive skin. Soap-free, fragrance-free, and pH balanced.",
    price: 990, oldPrice: 1100, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1619451334792-150fd785ee74?q=80&w=800"],
    stock: 180, featured: true, discount: 10,
    ingredients: ["Aqua", "PEG-6 Caprylic/Capric Glycerides", "Fructooligosaccharides", "Mannitol", "Xylitol"],
    skinType: ["sensitive", "all"], concern: ["makeup removal", "redness"],
    routine: "cleanser", isSubscriptionAvailable: true
  },

  // TONERS
  {
    name: "COSRX AHA/BHA Clarifying Treatment Toner",
    description: "An exfoliating toner that hydrates and retexturizes skin with natural AHA and BHA. Controls oil and prevents blackheads.",
    price: 1090, oldPrice: 1250, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1596462502278-27bf85033e5a?q=80&w=800"],
    stock: 150, featured: true, discount: 12,
    ingredients: ["Water", "Salix Alba Bark Water", "Pyrus Malus Fruit Water", "Glycolic Acid", "Betaine Salicylate"],
    skinType: ["oily", "combination", "acne-prone"], concern: ["acne", "pores", "brightening"],
    routine: "toner", isSubscriptionAvailable: true
  },
  {
    name: "Minimalist PHA 3% + Biotic Toner",
    description: "A gentle exfoliating toner for sensitive skin. PHA (Gluconolactone) works on the surface to remove dead cells while Prebiotics strengthen the skin barrier.",
    price: 499, oldPrice: 499, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1615397323628-9477b8b211f4?q=80&w=800"],
    stock: 300, featured: false, discount: 0,
    ingredients: ["Aqua", "Gluconolactone", "Niacinamide", "Lactococcus Ferment Lysate", "Sodium Hyaluronate"],
    skinType: ["all", "sensitive"], concern: ["texture", "dead skin"],
    routine: "toner", isSubscriptionAvailable: true
  },
  {
    name: "Plum 3% Vitamin C Toner",
    description: "Glow-boosting toner with Vitamin C, Kakadu Plum and Mandelic Acid. Targets dark spots and gives an instant radiance boost.",
    price: 425, oldPrice: 450, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1627308595229-7830f5c9c66e?q=80&w=800"],
    stock: 250, featured: false, discount: 5,
    ingredients: ["Aqua", "Ethyl Ascorbic Acid", "Mandelic Acid", "Kakadu Plum Extract", "Glycerin"],
    skinType: ["all", "dull"], concern: ["brightening", "pigmentation"],
    routine: "toner", isSubscriptionAvailable: true
  },

  // SERUMS
  {
    name: "The Ordinary Niacinamide 10% + Zinc 1%",
    description: "High-strength vitamin and mineral blemish formula. Reduces the appearance of skin blemishes and congestion.",
    price: 799, oldPrice: 850, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1599305090598-fe179d501227?q=80&w=800"],
    stock: 200, featured: true, discount: 6,
    ingredients: ["Aqua", "Niacinamide", "Pentylene Glycol", "Zinc PCA", "Dimethyl Isosorbide"],
    skinType: ["oily", "combination"], concern: ["acne", "oil control", "pores"],
    routine: "serum", isSubscriptionAvailable: true
  },
  {
    name: "Minimalist 10% Niacinamide Face Serum",
    description: "Daily serum that targets acne marks and dark spots. Formulated with Zinc for sebum control. Pure, fragrance-free formula.",
    price: 599, oldPrice: 599, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1616401784845-180882ba9ba8?q=80&w=800"],
    stock: 350, featured: true, discount: 0,
    ingredients: ["Aqua", "Niacinamide", "Glycerin", "Zinc PCA", "Matmarine"],
    skinType: ["oily", "combination", "normal"], concern: ["acne", "dark spots"],
    routine: "serum", isSubscriptionAvailable: true
  },
  {
    name: "The Ordinary Hyaluronic Acid 2% + B5",
    description: "A water-based formula combining low, medium, and high-molecular weight hyaluronic acid for multi-depth hydration.",
    price: 850, oldPrice: 900, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?q=80&w=800"],
    stock: 150, featured: true, discount: 5,
    ingredients: ["Aqua", "Sodium Hyaluronate", "Pentylene Glycol", "Panthenol", "Citric Acid"],
    skinType: ["dry", "all"], concern: ["dryness", "dehydration"],
    routine: "serum", isSubscriptionAvailable: true
  },
  {
    name: "Minimalist 10% Vitamin C Serum",
    description: "Made with stable Vitamin C derivative (Ethyl Ascorbic Acid) to brighten and protect against environmental damage.",
    price: 699, oldPrice: 699, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1556228720-192a6c8e3100?q=80&w=800"],
    stock: 280, featured: false, discount: 0,
    ingredients: ["Aqua", "Ethyl Ascorbic Acid", "Ethoxydiglycol", "Centella Asiatica Leaf Water", "Acetyl Glucosamine"],
    skinType: ["all", "dull"], concern: ["brightening", "anti-aging"],
    routine: "serum", isSubscriptionAvailable: true
  },
  {
    name: "The Ordinary Retinol 0.2% in Squalane",
    description: "A water-free solution containing 0.2% pure Retinol, an ingredient that can reduce the appearances of fine lines and photo damage.",
    price: 950, oldPrice: 1050, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1608248593842-8399589ebaf7?q=80&w=800"],
    stock: 90, featured: true, discount: 10,
    ingredients: ["Squalane", "Caprylic/Capric Triglyceride", "Retinol", "Solanum Lycopersicum Fruit Extract"],
    skinType: ["mature", "normal"], concern: ["fine lines", "wrinkles", "aging"],
    routine: "serum", isSubscriptionAvailable: true
  },

  // MOISTURIZERS
  {
    name: "Neutrogena Hydro Boost Water Gel",
    description: "Instantly quenches dry skin and keeps it looking smooth, supple and hydrated day after day. Absorbs quickly like a gel.",
    price: 1050, oldPrice: 1150, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1608248593842-8399589ebaf7?q=80&w=800"],
    stock: 120, featured: true, discount: 8,
    ingredients: ["Water", "Dimethicone", "Glycerin", "Olive Extract", "Sodium Hyaluronate"],
    skinType: ["dry", "normal", "combination"], concern: ["dryness", "hydration"],
    routine: "moisturizer", isSubscriptionAvailable: true
  },
  {
    name: "Dot & Key 72 Hour Hydrating Gel",
    description: "Infused with Probiotics and Rice Water, this gel moisturizer strengthens skin barrier and locks in moisture for 72 hours.",
    price: 695, oldPrice: 750, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1611082231994-f11279ae09a7?q=80&w=800"],
    stock: 220, featured: false, discount: 8,
    ingredients: ["Aqua", "Glycerin", "Probiotics", "Rice Water", "Hyaluronic Acid"],
    skinType: ["all", "dry"], concern: ["hydration", "barrier repair"],
    routine: "moisturizer", isSubscriptionAvailable: true
  },
  {
    name: "Plum Green Tea Renewed Clarity Night Gel",
    description: "Lightweight night gel for acne-prone skin. Infused with antioxidant Green Tea and Glycolic Acid for clear, hydrated skin.",
    price: 575, oldPrice: 575, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1615397323628-9477b8b211f4?q=80&w=800"],
    stock: 300, featured: false, discount: 0,
    ingredients: ["Aqua", "Aloe Barbadensis Leaf Juice", "Green Tea Extract", "Glycolic Acid", "Argan Oil"],
    skinType: ["oily", "combination"], concern: ["acne", "oil control"],
    routine: "moisturizer", isSubscriptionAvailable: true
  },

  // SUNSCREENS
  {
    name: "Aqualogica Radiance+ Dewy Sunscreen",
    description: "Packed with Watermelon and Niacinamide, this sunscreen offers SPF 50+ protection with a dewy, non-greasy finish.",
    price: 399, oldPrice: 399, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1616401784845-180882ba9ba8?q=80&w=800"],
    stock: 400, featured: false, discount: 0,
    ingredients: ["Water", "Octocrylene", "Ethylhexyl Methoxycinnamate", "Niacinamide", "Watermelon Extract"],
    skinType: ["all"], concern: ["sun protection", "brightening"],
    routine: "sunscreen", isSubscriptionAvailable: true
  },
  {
    name: "Minimalist Sunscreen SPF 50",
    description: "Broad-spectrum sunscreen formulated with 4 effective UV filters. Leaves no white cast and has a soft-matte finish.",
    price: 399, oldPrice: 399, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1556228720-192a6c8e3100?q=80&w=800"],
    stock: 350, featured: true, discount: 0,
    ingredients: ["Aqua", "Tinosorb S", "Tinosorb M", "Avobenzone", "Titanium Dioxide"],
    skinType: ["all"], concern: ["sun protection", "UVA/UVB"],
    routine: "sunscreen", isSubscriptionAvailable: true
  },
  {
    name: "Dot & Key Vitamin C + E Bright Sunscreen",
    description: "Double the power with Vitamin C and E. SPF 50 PA+++ protection that brightens while shielding from the sun.",
    price: 495, oldPrice: 495, category: "Skincare",
    images: ["https://images.unsplash.com/photo-1524334228333-0f6db392f8a1?q=80&w=800"],
    stock: 250, featured: false, discount: 0,
    ingredients: ["Water", "Ethyl Ascorbic Acid", "Tocopherol", "Octinoxate", "Zinc Oxide"],
    skinType: ["all"], concern: ["sun protection", "dullness"],
    routine: "sunscreen", isSubscriptionAvailable: true
  },
  
  // ─── MAKEUP (10 Products) ───
  
  {
    name: "SUGAR Cosmetics Matte As Hell Crayon Lipstick",
    description: "Highly pigmented, long-wear matte crayon lipstick. Comes with a sharpener for precise application.",
    price: 849, oldPrice: 899, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=800"],
    stock: 200, featured: true, discount: 6,
    ingredients: ["Dimethicone", "Silica", "Ceresin", "Synthetic Wax", "Isononyl Isononanoate"],
    skinType: ["all"], concern: ["long-wear", "matte"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "Nykaa Matte to Last! Liquid Lipstick",
    description: "A transfer-proof, ultra-matte liquid lipstick that lasts all day without drying your lips.",
    price: 599, oldPrice: 650, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1625091015120-66b616cbae09?q=80&w=800"],
    stock: 300, featured: true, discount: 8,
    ingredients: ["Isododecane", "Cyclopentasiloxane", "Trimethylsiloxysilicate", "Synthetic Wax"],
    skinType: ["all"], concern: ["matte", "liquid"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "Maybelline Fit Me Matte + Poreless Foundation",
    description: "Liquid foundation that matches skin tone and texture for a natural-looking matte finish.",
    price: 599, oldPrice: 700, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1599733594230-6b823276abcc?q=80&w=800"],
    stock: 400, featured: true, discount: 14,
    ingredients: ["Aqua", "Cyclohexasiloxane", "Nylon-12", "Isododecane", "Alcohol Denat."],
    skinType: ["oily", "combination"], concern: ["coverage", "pores"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "Kay Beauty Matte Action Lip Liner",
    description: "Define your lips with precision. Kay Beauty lip liners are ultra-creamy and transfer-proof.",
    price: 550, oldPrice: 550, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1596462502278-27bf85033e5a?q=80&w=800"],
    stock: 200, featured: false, discount: 0,
    ingredients: ["Hydrogenated Olive Oil Stearyl Esters", "Cera Alba", "Mica"],
    skinType: ["all"], concern: ["definition"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "Lakme Eyeconic Kajal - Black",
    description: "22-hour long stay, smudge-proof and waterproof kajal for intense black eyes.",
    price: 275, oldPrice: 300, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=800"],
    stock: 600, featured: true, discount: 8,
    ingredients: ["Mica", "Talc", "Iron Oxides", "Synthetic Wax"],
    skinType: ["all"], concern: ["black eyes", "kohl"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "Maybelline New York Colossal Mascara",
    description: "Infinite length and high volume for your lashes. Waterproof and clump-free formula.",
    price: 499, oldPrice: 550, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1631214500115-598fa2cb1839?q=80&w=800"],
    stock: 150, featured: false, discount: 9,
    ingredients: ["Aqua", "Paraffin", "Potassium Cetyl Phosphate", "Cera Alba"],
    skinType: ["all"], concern: ["volume", "length"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "ELF Cosmetics Jelly Pop Dew Primer",
    description: "A glue-like primer that grips makeup for all-day wear. Hydrating jelly texture with a dewy finish.",
    price: 950, oldPrice: 950, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=800"],
    stock: 120, featured: true, discount: 0,
    ingredients: ["Water", "Glycerin", "Propylene Glycol", "Aloe Barbadensis Leaf Extract"],
    skinType: ["all", "dry"], concern: ["long-lasting", "dewy"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "SUGAR Contour De Force Face Palette",
    description: "All-in-one face palette featuring contour, highlighter, and blush for a sculpted look.",
    price: 799, oldPrice: 850, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1512496015851-a90fb38ba796?q=80&w=800"],
    stock: 180, featured: false, discount: 6,
    ingredients: ["Talc", "Mica", "Dimethicone", "Ethylhexyl Palmitate"],
    skinType: ["all"], concern: ["shimmer", "sculpt"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "Nykaa Get Glossy! Lip Gloss",
    description: "High-shine lip gloss that leaves your lips looking fuller and moisturized. Non-sticky formula.",
    price: 399, oldPrice: 399, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1586495777744-4413f21062fa?q=80&w=800"],
    stock: 250, featured: false, discount: 0,
    ingredients: ["Polybutene", "Mineral Oil", "Silica Dimethyl Silylate"],
    skinType: ["all"], concern: ["glossy", "shine"],
    routine: "", isSubscriptionAvailable: false
  },
  {
    name: "Maybelline Instant Age Rewind Concealer",
    description: "Multi-functional concealer that erases dark circles and contours with a micro-corrector applicator.",
    price: 699, oldPrice: 799, category: "Makeup",
    images: ["https://images.unsplash.com/photo-1625091015120-66b616cbae09?q=80&w=800"],
    stock: 140, featured: true, discount: 12,
    ingredients: ["Aqua", "Cyclopentasiloxane", "Dimethicone", "Isododecane"],
    skinType: ["all"], concern: ["dark circles", "blemishes"],
    routine: "", isSubscriptionAvailable: false
  },

  // ─── HAIRCARE (10 Products) ───

  {
    name: "WOW Skin Science Apple Cider Vinegar Shampoo",
    description: "Detoxifying shampoo for hair and scalp. Helps clear build-up and restore shine with ACV.",
    price: 499, oldPrice: 550, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1526947425960-945c6e72858f?q=80&w=800"],
    stock: 300, featured: true, discount: 9,
    ingredients: ["Aqua", "Apple Cider Vinegar", "Sodium Lauroyl Sarcosinate", "Glycerin"],
    skinType: ["all"], concern: ["cleaning", "shine", "detox"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "L'Oreal Paris Extraordinary Oil Hair Serum",
    description: "Versatile hair serum that tames frizz and adds exceptional shine to all hair types.",
    price: 599, oldPrice: 650, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1610991148731-3180800a7572?q=80&w=800"],
    stock: 250, featured: true, discount: 8,
    ingredients: ["Cyclopentasiloxane", "Dimethiconol", "Chamomilla Recutita Flower Extract"],
    skinType: ["all"], concern: ["frizz", "dullness"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "BBlunt Intense Moisture Hair Mask",
    description: "Deep conditioning treatment for dry, rebellious hair. Enriched with Vitamin E and Jojoba for soft, smooth tresses.",
    price: 550, oldPrice: 550, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=800"],
    stock: 180, featured: false, discount: 0,
    ingredients: ["Water", "Cetearyl Alcohol", "Jojoba Seed Oil", "Vitamin E"],
    skinType: ["dry hair"], concern: ["dryness", "damage"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "Mamaearth Onion Hair Oil",
    description: "Traditional onion oil for hair growth and hair fall control. Non-sticky and sulfur-rich formula.",
    price: 399, oldPrice: 450, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?q=80&w=800"],
    stock: 350, featured: true, discount: 11,
    ingredients: ["Onion Seed Oil", "Black Seed Oil", "Almond Oil", "Amla Oil"],
    skinType: ["all"], concern: ["hair fall", "growth"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "Tresemme Keratin Smooth Shampoo",
    description: "Infused with Keratin and Argan Oil to give you smooth, manageable hair with less frizz for up to 3 days.",
    price: 450, oldPrice: 450, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1585232004423-244e0e6904e3?q=80&w=800"],
    stock: 400, featured: false, discount: 0,
    ingredients: ["Water", "Sodium Laureth Sulfate", "Hydrolyzed Keratin", "Argan Oil"],
    skinType: ["frizzy hair"], concern: ["frizz", "smoothing"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "Minimalist Hair Growth Actives 18%",
    description: "Clinically proven hair growth serum containing Redensyl, Anagain, and Procapil to increase hair density.",
    price: 799, oldPrice: 799, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1610991148731-3180800a7572?q=80&w=800"],
    stock: 120, featured: true, discount: 0,
    ingredients: ["Aqua", "Redensyl", "Anagain", "Procapil", "Saw Palmetto Extract"],
    skinType: ["thinning hair"], concern: ["hair loss", "density"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "The Ordinary Multi-Peptide Serum for Hair Density",
    description: "Lightweight, non-greasy hair serum with a concentrated combination of technologies to support thicker, denser, fuller-looking hair.",
    price: 1550, oldPrice: 1550, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?q=80&w=800"],
    stock: 80, featured: true, discount: 0,
    ingredients: ["Aqua", "Propanediol", "Butylene Glycol", "Peptides", "Caffeine"],
    skinType: ["all"], concern: ["hair density"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "L'Oreal Paris Repairing Conditioner",
    description: "Expertly targets damaged areas and repairs hair structure for 5x less hair breakage after just one use.",
    price: 350, oldPrice: 350, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1526947425960-945c6e72858f?q=80&w=800"],
    stock: 280, featured: false, discount: 0,
    ingredients: ["Water", "Cetearyl Alcohol", "Ceramide", "Fruit Extract"],
    skinType: ["damaged hair"], concern: ["breakage", "repair"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "Schwarzkopf Professional SPA Essence Mask",
    description: "Intensive treatment for calm and refreshed feeling hair. Revitalizes hair with deep hydration.",
    price: 750, oldPrice: 750, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?q=80&w=800"],
    stock: 150, featured: false, discount: 0,
    ingredients: ["Water", "Glycerin", "Citrus Extract", "Panthenol"],
    skinType: ["all hair"], concern: ["hydration", "calm"],
    routine: "", isSubscriptionAvailable: true
  },
  {
    name: "OGX Renewing + Argan Oil of Morocco",
    description: "A unique blend of Vitamin E and antioxidants that helps to maintain elasticity and shine of the hair.",
    price: 899, oldPrice: 899, category: "Haircare",
    images: ["https://images.unsplash.com/photo-1585232004423-244e0e6904e3?q=80&w=800"],
    stock: 200, featured: true, discount: 0,
    ingredients: ["Cyclotetrasiloxane", "Argania Spinosa Kernel Oil", "Linum Usitatissimum Oil"],
    skinType: ["dry hair"], concern: ["elasticity", "shine"],
    routine: "", isSubscriptionAvailable: true
  }
];

async function seedDatabase() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    
    console.log("Dropping existing products...");
    await Product.deleteMany({});
    
    console.log(`Seeding ${advancedProducts.length} realistic advanced products...`);
    await Product.insertMany(advancedProducts);
    
    console.log("✅ Database seeded successfully with hyper-realistic advanced data!");
    process.exit(0);
  } catch (err) {
    console.error("❌ Failed to seed database:", err);
    process.exit(1);
  }
}

seedDatabase();

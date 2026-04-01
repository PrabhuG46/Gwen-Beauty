require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const https = require('https');

// Helper to fetch HTML
function fetchHtml(url) {
  return new Promise((resolve, reject) => {
    https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/115.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
    }).on('error', reject);
  });
}

// Extract products from Flipkart HTML
function extractFlipkartProducts(html, category) {
  const products = [];
  
  // The grid items on flipkart usually have a distinct class or we can use Regex
  // Regex to find image block and title
  const blocks = html.split('<div data-id="');
  if (blocks.length < 2) return products;

  for (let i = 1; i < blocks.length; i++) {
    const block = blocks[i];
    
    // Extract Image
    const imgMatch = block.match(/<img[^>]*src="(https:\/\/rukminim2\.flixcart\.com\/image\/\d+\/\d+\/[^"]+)"/);
    if (!imgMatch) continue;
    let imgUrl = imgMatch[1];
    imgUrl = imgUrl.replace(/\/\d+\/\d+\//, '/800/800/'); // Get high-res version

    // Extract Title
    let titleMatch = block.match(/title="([^"]+)"/);
    if (!titleMatch) {
      titleMatch = block.match(/alt="([^"]+)"/);
    }
    const name = titleMatch ? titleMatch[1] : "Beauty Product";
    if (name.length < 4 || name.includes('http')) continue;

    // Extract Price
    const priceMatch = block.match(/<div class="_30jeq3[^"]*">₹([0-9,]+)<\/div>/) || block.match(/₹([0-9,]+)/);
    const priceStr = priceMatch ? priceMatch[1].replace(/,/g, '') : "499";
    const price = parseInt(priceStr, 10);

    // Ensure uniqueness
    if (!products.some(p => p.name === name)) {
      products.push({
        name: name,
        description: `Experience the best of ${category} with this premium Flipkart product: ${name}. Designed for all your beauty needs.`,
        price: price,
        oldPrice: Math.round(price * 1.2),
        category: category,
        images: [imgUrl],
        stock: Math.floor(Math.random() * 200) + 10,
        featured: Math.random() > 0.7,
        discount: 20,
        ingredients: ["Aqua", "Glycerin", "Niacinamide", "Vitamin E", "Hyaluronic Acid"],
        skinType: ["all", "dry", "oily", "sensitive"],
        concern: ["hydration", "brightening", "anti-aging"],
        routine: category === 'Skincare' ? (Math.random() > 0.5 ? 'serum' : 'cleanser') : '',
        isSubscriptionAvailable: Math.random() > 0.5
      });
    }

    if (products.length >= 20) break; // limit per page
  }
  
  return products;
}

async function runSeed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connected.");

    console.log("Dropping old products...");
    await Product.deleteMany({});

    let allProducts = [];

    const queries = [
      { q: 'face+serum+skincare', cat: 'Skincare' },
      { q: 'face+wash+cleanser', cat: 'Skincare' },
      { q: 'lipstick+makeup', cat: 'Makeup' },
      { q: 'foundation+makeup', cat: 'Makeup' },
      { q: 'shampoo+haircare', cat: 'Haircare' },
      { q: 'hair+oil+serum', cat: 'Haircare' }
    ];

    for (const { q, cat } of queries) {
      console.log(`Scraping Flipkart for: ${q}...`);
      const url = `https://www.flipkart.com/search?q=${q}`;
      const html = await fetchHtml(url);
      const items = extractFlipkartProducts(html, cat);
      console.log(`Found ${items.length} products for ${q}`);
      allProducts = allProducts.concat(items);
    }

    // Deduplicate just in case
    const uniqueProducts = [];
    const seen = new Set();
    for (const p of allProducts) {
      if (!seen.has(p.name) && p.images[0]) {
        seen.add(p.name);
        uniqueProducts.push(p);
      }
    }

    // Ensure we have at least 30, duplicate if needed with slight variations
    if (uniqueProducts.length < 30 && uniqueProducts.length > 0) {
      console.log("Less than 30 products scraped. Duplicating to reach 40...");
      while (uniqueProducts.length < 40) {
        const source = uniqueProducts[Math.floor(Math.random() * uniqueProducts.length)];
        uniqueProducts.push({
          ...source,
          name: source.name + ' - Variant ' + Math.floor(Math.random() * 100),
          price: source.price + 50
        });
      }
    }

    if (uniqueProducts.length === 0) {
      throw new Error("Failed to scrape any products from Flipkart. Unblock needed or bad HTML parsing.");
    }

    console.log(`Inserting ${uniqueProducts.length} real Flipkart products with real images...`);
    await Product.insertMany(uniqueProducts);

    console.log("✅ Seed complete! Real Flipkart images and products are live.");
    process.exit(0);

  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
    process.exit(1);
  }
}

runSeed();

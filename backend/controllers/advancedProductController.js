// controllers/advancedProductController.js
const Product = require('../models/Product');
const AuthenticityCode = require('../models/AuthenticityCode');
const { v4: uuidv4 } = require('uuid');

// ── Helper: Ingredient similarity score (Jaccard index) ──────────────────────
function ingredientSimilarity(a, b) {
  if (!a?.length || !b?.length) return 0;
  const setA = new Set(a.map(i => i.toLowerCase().trim()));
  const setB = new Set(b.map(i => i.toLowerCase().trim()));
  const intersection = [...setA].filter(x => setB.has(x)).length;
  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : Math.round((intersection / union) * 100);
}

// ── Helper: Parse natural language query ─────────────────────────────────────
function parseNaturalQuery(q) {
  const filter = {};
  const prices = q.match(/under\s*(\d+)/i) || q.match(/below\s*(\d+)/i);
  if (prices) filter.maxPrice = Number(prices[1]);

  const skinTypes = ['oily', 'dry', 'combination', 'sensitive', 'normal'];
  const foundSkin = skinTypes.find(s => q.toLowerCase().includes(s));
  if (foundSkin) filter.skinType = foundSkin;

  const concerns = ['acne', 'dark spots', 'wrinkle', 'pigmentation', 'hydration', 'brightening', 'anti-aging'];
  const foundConcern = concerns.find(c => q.toLowerCase().includes(c));
  if (foundConcern) filter.concern = foundConcern;

  return filter;
}

// GET /api/products/search?q=... (Smart Search)
exports.smartSearch = async (req, res) => {
  try {
    const { q = '', skinType, concern, minPrice, maxPrice, ingredients } = req.query;
    const dbFilter = {};

    // Natural language parsing
    const parsed = parseNaturalQuery(q);
    const effectiveMaxPrice = maxPrice || parsed.maxPrice;
    const effectiveSkinType = skinType || parsed.skinType;
    const effectiveConcern = concern || parsed.concern;

    // Price range
    if (effectiveMaxPrice) dbFilter.price = { ...dbFilter.price, $lte: Number(effectiveMaxPrice) };
    if (minPrice) dbFilter.price = { ...dbFilter.price, $gte: Number(minPrice) };

    // Skin type filter
    if (effectiveSkinType) dbFilter.skinType = { $in: [effectiveSkinType] };

    // Concern filter
    if (effectiveConcern) dbFilter.concern = { $in: [effectiveConcern] };

    // Ingredient filter
    if (ingredients) {
      const list = ingredients.split(',').map(i => i.trim());
      dbFilter.ingredients = { $in: list };
    }

    let products;
    // Full-text search if query is a real word
    const cleanQ = q.replace(/(under|below)\s*\d+/gi, '').replace(/(oily|dry|combination|sensitive|normal)/gi, '').trim();
    if (cleanQ.length > 1) {
      products = await Product.find({ $text: { $search: cleanQ }, ...dbFilter }).sort({ score: { $meta: 'textScore' } }).limit(20);
      // Fallback to regex if no text index results
      if (!products.length) {
        products = await Product.find({
          $or: [
            { name: { $regex: cleanQ, $options: 'i' } },
            { description: { $regex: cleanQ, $options: 'i' } },
            { category: { $regex: cleanQ, $options: 'i' } },
          ],
          ...dbFilter,
        }).limit(20);
      }
    } else {
      products = await Product.find(dbFilter).limit(20);
    }

    res.json({ products, count: products.length, filters: { q, skinType: effectiveSkinType, concern: effectiveConcern, maxPrice: effectiveMaxPrice } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/products/dupes - Dupe finder
exports.findDupes = async (req, res) => {
  try {
    const { productId } = req.body;
    const source = await Product.findById(productId);
    if (!source) return res.status(404).json({ message: 'Product not found.' });

    // Find all products in same category, cheaper
    const candidates = await Product.find({
      _id: { $ne: productId },
      category: source.category,
      price: { $lt: source.price },
    }).limit(30);

    // Score by ingredient similarity
    const scored = candidates
      .map(p => ({
        product: p,
        similarity: ingredientSimilarity(source.ingredients, p.ingredients),
        savings: source.price - p.price,
      }))
      .filter(x => x.similarity > 0 || candidates.length < 5) // show some even with no ingredients
      .sort((a, b) => b.similarity - a.similarity || b.savings - a.savings)
      .slice(0, 5);

    res.json({
      source: { name: source.name, price: source.price, ingredients: source.ingredients },
      dupes: scored.map(({ product: p, similarity, savings }) => ({
        _id: p._id, name: p.name, price: p.price, images: p.images, category: p.category,
        ingredients: p.ingredients, similarity, savings,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/products/compare - Side-by-side ingredient comparison
exports.compareProducts = async (req, res) => {
  try {
    const { productIdA, productIdB } = req.body;
    if (!productIdA || !productIdB) return res.status(400).json({ message: 'Two product IDs required.' });

    const [a, b] = await Promise.all([Product.findById(productIdA), Product.findById(productIdB)]);
    if (!a || !b) return res.status(404).json({ message: 'One or both products not found.' });

    const setA = new Set((a.ingredients || []).map(i => i.toLowerCase().trim()));
    const setB = new Set((b.ingredients || []).map(i => i.toLowerCase().trim()));
    const shared = [...setA].filter(i => setB.has(i));
    const onlyA = [...setA].filter(i => !setB.has(i));
    const onlyB = [...setB].filter(i => !setA.has(i));
    const similarity = ingredientSimilarity(a.ingredients, b.ingredients);

    // Safety flags (simplified)
    const flaggedIngredients = ['fragrance', 'alcohol', 'parabens', 'sulfates', 'formaldehyde'];
    const flagsA = (a.ingredients || []).filter(i => flaggedIngredients.some(f => i.toLowerCase().includes(f)));
    const flagsB = (b.ingredients || []).filter(i => flaggedIngredients.some(f => i.toLowerCase().includes(f)));

    res.json({
      productA: { _id: a._id, name: a.name, price: a.price, images: a.images, ingredients: a.ingredients, skinType: a.skinType, concern: a.concern, safetyFlags: flagsA },
      productB: { _id: b._id, name: b.name, price: b.price, images: b.images, ingredients: b.ingredients, skinType: b.skinType, concern: b.concern, safetyFlags: flagsB },
      comparison: { shared, onlyInA: onlyA, onlyInB: onlyB, similarityPercent: similarity },
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/cart/add-routine - Add full skincare routine to cart data
exports.getRoutineProducts = async (req, res) => {
  try {
    const routineSteps = ['cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen'];
    const products = await Product.find({ routine: { $in: routineSteps } });

    // One product per routine step
    const routine = {};
    routineSteps.forEach(step => {
      const match = products.find(p => p.routine === step);
      if (match) routine[step] = match;
    });

    res.json({ routine, steps: routineSteps });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/verify-product - Verify product authenticity
exports.verifyProduct = async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ message: 'Serial code required.' });

    const record = await AuthenticityCode.findOne({ code }).populate('product', 'name category images');
    if (!record) return res.status(404).json({ message: 'Invalid code. This product may not be authentic.', authentic: false });
    if (record.isVerified) {
      return res.json({ authentic: true, alreadyVerified: true, product: record.product, verifiedAt: record.verifiedAt, message: 'This code was already verified. Please ensure this is your own product.' });
    }

    record.isVerified = true;
    record.verifiedAt = new Date();
    record.verifiedBy = req.userId || null;
    await record.save();

    res.json({ authentic: true, alreadyVerified: false, product: record.product, message: '✅ Product is authentic!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/recommendations/weather/:userId - Weather-based recommendations  
exports.weatherRecommendations = async (req, res) => {
  try {
    const { lat, lon, city } = req.query;
    let weatherData = null;
    let concern = 'hydration'; // default

    const WEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;

    if (WEATHER_API_KEY && (lat || city)) {
      try {
        const axios = require('axios');
        const url = lat
          ? `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${WEATHER_API_KEY}&units=metric`
          : `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric`;
        const response = await axios.get(url);
        weatherData = response.data;
        const temp = weatherData.main?.temp;
        const humidity = weatherData.main?.humidity;
        const condition = weatherData.weather?.[0]?.main?.toLowerCase();

        // Map weather to skin concern
        if (condition?.includes('rain') || humidity > 80) concern = 'acne';
        else if (temp > 30 || condition?.includes('clear')) concern = 'sun protection';
        else if (temp < 15 || humidity < 30) concern = 'dryness';
        else if (condition?.includes('cloud')) concern = 'brightening';
        else concern = 'hydration';
      } catch (weatherErr) {
        console.warn('Weather API error:', weatherErr.message);
      }
    }

    const products = await Product.find({ concern: { $in: [concern] } }).limit(6);

    res.json({
      weather: weatherData ? {
        city: weatherData.name,
        temp: weatherData.main?.temp,
        humidity: weatherData.main?.humidity,
        condition: weatherData.weather?.[0]?.description,
      } : null,
      concern,
      recommendations: products,
      tip: getTip(concern),
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

function getTip(concern) {
  const tips = {
    'acne': 'Humid weather can clog pores. Use gentle, non-comedogenic products.',
    'sun protection': 'High UV today! Apply SPF 50+ sunscreen every 2 hours.',
    'dryness': 'Cold dry air strips moisture. Layer a serum under your moisturizer.',
    'brightening': 'Overcast days are perfect for vitamin C products.',
    'hydration': 'Keep skin hydrated throughout the day with a good moisturizer.',
  };
  return tips[concern] || 'Take care of your skin today!';
}

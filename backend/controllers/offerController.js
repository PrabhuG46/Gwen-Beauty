// controllers/offerController.js
const UserActivity = require('../models/UserActivity');
const Product = require('../models/Product');
const User = require('../models/User');

// POST /api/activity - Track a user action
exports.trackActivity = async (req, res) => {
  try {
    const { productId, action } = req.body;
    const product = await Product.findById(productId).select('category concern');
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    await UserActivity.create({
      user: req.userId,
      product: productId,
      action,
      productCategory: product.category,
      productConcern: product.concern || [],
    });

    res.json({ message: 'Activity tracked.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/offers/personalized/:userId - Return personalized offers
exports.getPersonalizedOffers = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Aggregate top concerns & categories from user activity
    const activities = await UserActivity.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(50);

    // Count concern frequency
    const concernCount = {};
    const categoryCount = {};
    activities.forEach(a => {
      (a.productConcern || []).forEach(c => { concernCount[c] = (concernCount[c] || 0) + 1; });
      if (a.productCategory) categoryCount[a.productCategory] = (categoryCount[a.productCategory] || 0) + 1;
    });

    const topConcern = Object.entries(concernCount).sort((a, b) => b[1] - a[1])[0]?.[0];
    const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0];

    // Find products matching top concern (exclude already purchased)
    const purchasedIds = activities.filter(a => a.action === 'purchase').map(a => a.product?.toString());
    let filter = { _id: { $nin: purchasedIds } };
    if (topConcern) filter.concern = topConcern;

    const recommendations = await Product.find(filter).limit(6).select('name price images category concern discount');

    // Check if user has been inactive > 30 days
    const lastActivity = activities[0];
    const daysSinceActive = lastActivity
      ? Math.floor((Date.now() - new Date(lastActivity.createdAt)) / (1000 * 60 * 60 * 24))
      : 999;
    const isInactive = daysSinceActive > 30;

    res.json({
      topConcern,
      topCategory,
      recommendations,
      inactiveDiscount: isInactive ? 15 : 0, // 15% off for inactive users
      message: isInactive
        ? `We missed you! Enjoy 15% off your next order.`
        : topConcern
          ? `Products for your ${topConcern} concern`
          : 'Curated picks for you',
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

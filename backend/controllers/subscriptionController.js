// controllers/subscriptionController.js
const Subscription = require('../models/Subscription');
const Product = require('../models/Product');

// POST /api/subscription - Create or update a subscription
exports.createSubscription = async (req, res) => {
  try {
    const { productId, frequency, quantity } = req.body;
    if (!productId || !frequency) return res.status(400).json({ message: 'Product and frequency required.' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found.' });
    if (!product.isSubscriptionAvailable) return res.status(400).json({ message: 'This product is not available for subscription.' });

    let sub = await Subscription.findOne({ user: req.userId, product: productId });
    if (sub) {
      sub.frequency = frequency;
      sub.quantity = quantity || 1;
      sub.status = 'active';
      sub.lastOrderDate = new Date();
    } else {
      sub = new Subscription({
        user: req.userId,
        product: productId,
        frequency,
        quantity: quantity || 1,
        lastOrderDate: new Date(),
      });
    }

    await sub.save();
    res.status(201).json({ message: 'Subscription saved!', subscription: sub });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/subscription/:userId - Get all subscriptions for a user
exports.getUserSubscriptions = async (req, res) => {
  try {
    const subs = await Subscription.find({ user: req.params.userId, status: 'active' })
      .populate('product', 'name price images category');
    res.json(subs);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// PUT /api/subscription/:id/cancel - Cancel a subscription
exports.cancelSubscription = async (req, res) => {
  try {
    const sub = await Subscription.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { status: 'cancelled' },
      { new: true }
    );
    if (!sub) return res.status(404).json({ message: 'Subscription not found.' });
    res.json({ message: 'Subscription cancelled.', subscription: sub });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

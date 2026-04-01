const mongoose = require('mongoose');

const userActivitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  action: {
    type: String,
    enum: ['view', 'cart', 'purchase', 'wishlist'],
    required: true,
  },
  productCategory: { type: String },
  productConcern: [String],
  createdAt: { type: Date, default: Date.now },
});

// TTL index - auto-clear activities older than 90 days
userActivitySchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

module.exports = mongoose.model('UserActivity', userActivitySchema);

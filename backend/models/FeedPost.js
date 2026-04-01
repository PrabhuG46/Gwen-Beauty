const mongoose = require('mongoose');

const feedPostSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  imageUrl: { type: String, default: '' },
  caption: { type: String, required: true, maxlength: 500 },
  usageDuration: { type: String, default: '2 weeks' }, // e.g. "3 weeks"
  skinType: {
    type: String,
    enum: ['oily', 'dry', 'combination', 'sensitive', 'normal'],
  },
  concern: { type: String, default: '' }, // e.g. "acne", "dark spots"
  rating: { type: Number, min: 1, max: 5 },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String },
    createdAt: { type: Date, default: Date.now },
  }],
  isVerifiedBuyer: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('FeedPost', feedPostSchema);

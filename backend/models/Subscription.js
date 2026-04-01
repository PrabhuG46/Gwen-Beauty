const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  frequency: {
    type: String,
    enum: ['monthly', '2months', '3months'],
    default: 'monthly',
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'cancelled'],
    default: 'active',
  },
  nextRefillDate: { type: Date },
  lastOrderDate: { type: Date },
  quantity: { type: Number, default: 1 },
}, { timestamps: true });

// Auto-compute nextRefillDate before save
subscriptionSchema.pre('save', function (next) {
  if (this.isModified('lastOrderDate') || this.isNew) {
    const now = this.lastOrderDate || new Date();
    const days = this.frequency === 'monthly' ? 30 : this.frequency === '2months' ? 60 : 90;
    this.nextRefillDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  }
  next();
});

module.exports = mongoose.model('Subscription', subscriptionSchema);

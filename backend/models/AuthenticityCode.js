const mongoose = require('mongoose');

const authenticityCodeSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  code: { type: String, required: true, unique: true },
  isVerified: { type: Boolean, default: false },
  verifiedAt: { type: Date },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  batch: { type: String, default: 'DEFAULT' },
}, { timestamps: true });

module.exports = mongoose.model('AuthenticityCode', authenticityCodeSchema);

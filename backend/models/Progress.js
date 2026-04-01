const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  week: { type: Number, required: true }, // week number 1, 2, 3...
  imageUrl: { type: String, default: '' }, // Cloudinary URL or base64
  notes: { type: String, default: '' },
  metrics: {
    acneCount: { type: Number, default: 0 },
    hydrationLevel: { type: Number, min: 0, max: 10, default: 5 },
    overallRating: { type: Number, min: 1, max: 10, default: 5 },
  },
}, { timestamps: true });

module.exports = mongoose.model('Progress', progressSchema);

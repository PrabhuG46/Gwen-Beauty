const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    oldPrice: { type: Number },
    category: { type: String, required: true },
    sizes: [{ type: String, enum: ['S', 'M', 'L', 'XL', 'XXL'] }],
    images: [{ type: String }],
    stock: { type: Number, default: 100 },
    featured: { type: Boolean, default: false },
    discount: { type: Number, default: 0 },
    // ── Feature Extensions ─────────────────────────────────────────
    ingredients: [{ type: String }],         // e.g. ["Niacinamide", "Hyaluronic Acid"]
    skinType: [{ type: String }],            // e.g. ["oily", "combination"]
    concern: [{ type: String }],             // e.g. ["acne", "dark spots"]
    routine: { type: String, default: '' },  // e.g. "cleanser", "serum", "sunscreen"
    isSubscriptionAvailable: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

// Text index for smart search
productSchema.index({
    name: 'text',
    description: 'text',
    ingredients: 'text',
    concern: 'text',
    skinType: 'text',
    category: 'text',
});

module.exports = mongoose.model('Product', productSchema);
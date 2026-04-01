const express = require('express');
const router = express.Router();
const adv = require('../controllers/advancedProductController');
const auth = require('../middleware/auth');

// Smart Search
router.get('/search', adv.smartSearch);

// Dupe Finder
router.post('/dupes', adv.findDupes);

// Side-by-side Ingredient Comparison
router.post('/compare', adv.compareProducts);

// Instant Routine Checkout
router.get('/routine', adv.getRoutineProducts);

// Product Authenticity Verification
router.post('/verify', adv.verifyProduct);

// Weather-based Recommendations
router.get('/recommendations/weather', adv.weatherRecommendations);

module.exports = router;

const express = require('express');
const router = express.Router();
const offerController = require('../controllers/offerController');
const auth = require('../middleware/auth');

// Track user activity (view, cart, purchase)
router.post('/activity', auth, offerController.trackActivity);

// Get personalized offers
router.get('/personalized/:userId', auth, offerController.getPersonalizedOffers);

module.exports = router;

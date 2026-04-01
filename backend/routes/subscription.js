const express = require('express');
const router = express.Router();
const subController = require('../controllers/subscriptionController');
const auth = require('../middleware/auth');

router.post('/', auth, subController.createSubscription);
router.get('/:userId', auth, subController.getUserSubscriptions);
router.put('/:id/cancel', auth, subController.cancelSubscription);

module.exports = router;

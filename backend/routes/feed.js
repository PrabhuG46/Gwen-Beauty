const express = require('express');
const router = express.Router();
const feedController = require('../controllers/feedController');
const auth = require('../middleware/auth');

router.post('/', auth, feedController.createPost);
router.get('/', feedController.getFeed);
router.post('/:id/like', auth, feedController.toggleLike);
router.post('/:id/comment', auth, feedController.addComment);

module.exports = router;

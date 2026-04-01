const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const auth = require('../middleware/auth');

router.post('/', auth, progressController.addEntry);
router.get('/:userId', auth, progressController.getProgress);
router.delete('/:entryId', auth, progressController.deleteEntry);

module.exports = router;

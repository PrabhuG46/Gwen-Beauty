// controllers/progressController.js
const Progress = require('../models/Progress');

// POST /api/progress - Add a new weekly entry
exports.addEntry = async (req, res) => {
  try {
    const { week, imageUrl, notes, metrics } = req.body;
    const userId = req.userId;

    if (!week) return res.status(400).json({ message: 'Week number is required.' });

    // Upsert — one entry per user per week
    const entry = await Progress.findOneAndUpdate(
      { user: userId, week },
      { imageUrl, notes, metrics },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    res.status(201).json({ message: 'Progress entry saved.', entry });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/progress/:userId - Get all progress entries for a user
exports.getProgress = async (req, res) => {
  try {
    const { userId } = req.params;
    // Protect: only allow user to get their own (or admins)
    if (req.userId !== userId && req.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }
    const entries = await Progress.find({ user: userId }).sort({ week: 1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// DELETE /api/progress/:entryId - Remove an entry
exports.deleteEntry = async (req, res) => {
  try {
    const entry = await Progress.findOneAndDelete({ _id: req.params.entryId, user: req.userId });
    if (!entry) return res.status(404).json({ message: 'Entry not found.' });
    res.json({ message: 'Entry deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

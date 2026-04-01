// controllers/feedController.js
const FeedPost = require('../models/FeedPost');
const Order = require('../models/Order');

// POST /api/feed - Create a community post (verified buyers only)
exports.createPost = async (req, res) => {
  try {
    const { productId, caption, imageUrl, usageDuration, skinType, concern, rating, orderId } = req.body;
    if (!productId || !caption) return res.status(400).json({ message: 'Product and caption required.' });

    // Verify buyer
    let isVerifiedBuyer = false;
    if (orderId) {
      const order = await Order.findOne({ _id: orderId, user: req.userId, 'products.product': productId });
      if (order) isVerifiedBuyer = true;
    } else {
      // Check any order containing this product
      const order = await Order.findOne({ user: req.userId, 'products.product': productId, orderStatus: 'Delivered' });
      if (order) isVerifiedBuyer = true;
    }

    const post = await FeedPost.create({
      user: req.userId,
      product: productId,
      orderId,
      imageUrl: imageUrl || '',
      caption,
      usageDuration,
      skinType,
      concern,
      rating,
      isVerifiedBuyer,
    });

    const populated = await post.populate('user', 'name');
    res.status(201).json({ message: 'Post created!', post: populated });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// GET /api/feed - Get all community posts
exports.getFeed = async (req, res) => {
  try {
    const { page = 1, limit = 12, productId } = req.query;
    const filter = {};
    if (productId) filter.product = productId;

    const posts = await FeedPost.find(filter)
      .populate('user', 'name')
      .populate('product', 'name images category')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await FeedPost.countDocuments(filter);
    res.json({ posts, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/feed/:id/like - Toggle like
exports.toggleLike = async (req, res) => {
  try {
    const post = await FeedPost.findById(req.params.id);
    if (!post) return res.status(404).json({ message: 'Post not found.' });

    const idx = post.likes.indexOf(req.userId);
    if (idx > -1) post.likes.splice(idx, 1);
    else post.likes.push(req.userId);

    await post.save();
    res.json({ likes: post.likes.length, liked: idx === -1 });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// POST /api/feed/:id/comment - Add a comment
exports.addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ message: 'Comment text required.' });

    const post = await FeedPost.findByIdAndUpdate(
      req.params.id,
      { $push: { comments: { user: req.userId, text } } },
      { new: true }
    ).populate('comments.user', 'name');

    if (!post) return res.status(404).json({ message: 'Post not found.' });
    res.json({ comments: post.comments });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

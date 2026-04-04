const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Initialize Express
const app = express();

// ── CORS ─────────────────────────────────────────────────────────
// Add your deployed frontend URL(s) here
const ALLOWED_ORIGINS = [
     'http://localhost:5173',
    'https://gwen23.vercel.app', 
    // ↓ Add your Vercel frontend URL after deploying (e.g. https://gwen-beauty.vercel.app)
    // 'https://YOUR-FRONTEND.vercel.app',
];

app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (curl, Postman, server-to-server)
        if (!origin) return callback(null, true);
        if (ALLOWED_ORIGINS.includes(origin) || origin.endsWith('.vercel.app') || origin.endsWith('.ngrok-free.app') || origin.endsWith('.ngrok.io')) {
            return callback(null, true);
        }
        callback(new Error(`CORS blocked: ${origin}`));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
    credentials: true
}));

// Bypass ngrok browser warning for API requests
app.use((req, res, next) => {
    res.setHeader('ngrok-skip-browser-warning', 'true');
    next();
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from parent directory (where admin.html is)
app.use(express.static(path.join(__dirname, '..')));

// Serve admin.html explicitly
app.get('/admin.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../admin.html'));
});

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ MongoDB Connected Successfully'))
.catch(err => console.log('❌ MongoDB Connection Error:', err));

// Import Routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');
const contactRoutes = require('./routes/contact');
const reviewRoutes = require('./routes/reviews');
// ── New Feature Routes ──────────────────────────────────────────────────────
const progressRoutes = require('./routes/progress');
const offerRoutes = require('./routes/offers');
const subscriptionRoutes = require('./routes/subscription');
const feedRoutes = require('./routes/feed');
const advancedRoutes = require('./routes/advanced');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/reviews', reviewRoutes);
// ── New Feature Routes ──────────────────────────────────────────────────────
app.use('/api/progress', progressRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api', advancedRoutes); // search, dupes, compare, routine, verify, weather

// Test Route
app.get('/', (req, res) => {
    res.json({ message: 'Beauty Parlor API is running!' });
});

// Start Server — only when run directly (local dev / Render)
// Exported for Vercel serverless (api/index.js)
if (require.main === module) {
    const PORT = process.env.PORT || 5001;
    app.listen(PORT, () => {
        console.log(`🚀 Server running on port ${PORT}`);
        console.log(`📊 Admin Panel: http://localhost:${PORT}/admin.html`);
    });
}

module.exports = app;

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();

// ─── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ─── Routes ───────────────────────────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const { protect } = require('./middleware/authMiddleware');

app.use('/api', authRoutes);
app.use('/api/items', itemRoutes);

// Protected dashboard route
app.get('/dashboard', protect, (req, res) => {
    res.json({
        message: `Welcome to dashboard, ${req.user.name}!`,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
        },
    });
});

// Root route
app.get('/', (req, res) => {
    res.json({ message: 'Lost & Found API is running...' });
});

// ─── Connect DB & Start Server ────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log('✅ MongoDB connected successfully');
        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('❌ MongoDB connection failed:', err.message);
        process.exit(1);
    });
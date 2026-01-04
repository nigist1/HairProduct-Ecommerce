const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');


const app = express();

// CORS configuration
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? (process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : true) // Allow all origins in production if FRONTEND_URL not set
    : ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Serve static files from the React app in production
if (process.env.NODE_ENV === 'production') {
  const frontendBuildPath = path.join(__dirname, 'frontend', 'dist');
  app.use(express.static(frontendBuildPath));
  
  // Handle React routing - catch-all for frontend routes (only non-API routes)
  // Express 5 requires named wildcards - use /*splat instead of *
  app.get('/*splat', (req, res, next) => {
    // Skip API routes - they should have been handled already
    if (req.path.startsWith('/auth') || req.path.startsWith('/products') || req.path.startsWith('/orders') || req.path.startsWith('/health')) {
      return next(); // Pass to 404 handler
    }
    res.sendFile(path.join(frontendBuildPath, 'index.html'));
  });
}

// 404 handler for unmatched API routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});


app.use(errorHandler);


const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
  
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to start server:', error);
    process.exit(1);
  }
};


if (process.env.NODE_ENV !== 'test' && require.main === module) {
  startServer();
}

module.exports = app;


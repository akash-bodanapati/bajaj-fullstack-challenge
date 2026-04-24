require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Route imports
const bfhlRoutes = require('./routes/bfhlRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Request Logging Middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${req.method}] ${req.originalUrl} - ${res.statusCode} [${duration}ms]`);
  });
  next();
});

// Middlewares
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', process.env.FRONTEND_URL].filter(Boolean),
  methods: ['GET', 'POST'],
  credentials: true
}));
app.use(express.json({ limit: '1mb' }));

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: "Bajaj API Running"
  });
});

// Production Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: "ok" });
});

// API routes
app.use('/bfhl', bfhlRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Unhandled Exception:", err.stack);
  res.status(500).json({
    is_success: false,
    message: "Internal Server Error"
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n=================================`);
  console.log(`🚀 Server started on PORT ${PORT}`);
  console.log(`=================================\n`);
});

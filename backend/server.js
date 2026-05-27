const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import database connection
const connectDB = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const dashboardRoutes = require('./routes/dashboard');
const tnpRoutes = require('./routes/tnp');
const placementsRoutes = require('./routes/placements');
const announcementsRoutes = require('./routes/announcements');
const approvalsRoutes = require('./routes/approvals');
const forgotPasswordRoutes = require('./routes/forgotPassword');
const resumeRoutes = require('./routes/resume');
const adminRoutes = require('./routes/admin');
const resumeBuilderRoutes = require('./routes/resumeBuilder');
const filesRoutes = require('./routes/files');

const app = express();

// Connect to database
connectDB();

// Security middleware (allow inline PDF/image preview from API)
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use(morgan('combined'));

// Static files for uploads (absolute path for reliability)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/tnp', tnpRoutes);
app.use('/api/placements', placementsRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/approvals', approvalsRoutes);
app.use('/api/forgot-password', forgotPasswordRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/resume-builder', resumeBuilderRoutes);
app.use('/api/files', filesRoutes);

// Email test route (admin only – remove in production)
app.get('/api/test-email', async (req, res) => {
  // Reset cached transporter so fresh credentials are picked up on each call
  const emailService = require('./services/emailService');
  emailService.resetTransporter();
  const to = req.query.to || 'test@example.com';
  const result = await emailService.sendStudentApprovalEmail(to, 'Test Student');
  res.json({
    ...result,
    hint: result.previewUrl
      ? 'Gmail SMTP not configured – using Ethereal preview. Open previewUrl in browser to see the email.'
      : result.success
      ? 'Real email sent via Gmail SMTP.'
      : 'Email failed. Check EMAIL_PASS in backend/.env (must be Gmail App Password).'
  });
});

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error:', err);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors
    });
  }
  
  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json({
      success: false,
      message: `${field} already exists`
    });
  }
  
  // JWT error
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      success: false,
      message: 'Invalid token'
    });
  }
  
  // Default error
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

const PORT = process.env.PORT || 5002;

const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV}`);
  console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log('❌ Unhandled Rejection:', err);
  server.close(() => {
    process.exit(1);
  });
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.log('❌ Uncaught Exception:', err);
  process.exit(1);
});

module.exports = app;

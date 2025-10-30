import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { createProxyMiddleware } from 'http-proxy-middleware';

import { authMiddleware } from './middleware/auth.middleware.js';
import { rateLimitMiddleware } from './middleware/rate-limit.middleware.js';
import { errorMiddleware } from './middleware/error.middleware.js';
import { loggingMiddleware } from './middleware/logging.middleware.js';
import { healthRouter } from './routes/health.routes.js';
import { logger } from './utils/logger.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());

// CORS configuration
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean);
app.use(cors({
  origin: allowedOrigins.length > 0 ? allowedOrigins : '*',
  credentials: true,
}));

// Logging
app.use(loggingMiddleware);

// Rate limiting
app.use(rateLimitMiddleware);

// Health check routes (no auth required)
app.use('/health', healthRouter);

// Auth routes (no JWT required for login/register)
// Note: Body parsing must come AFTER proxy routes to avoid consuming request body
app.use('/api/auth', createProxyMiddleware({
  target: process.env.AUTH_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/auth': '',
  },
  onProxyReq: (proxyReq, req, res) => {
    logger.debug(`Proxying to auth service: ${req.method} ${req.path}`);
    // Re-add body if it was parsed
    if (req.body) {
      const bodyData = JSON.stringify(req.body);
      proxyReq.setHeader('Content-Type', 'application/json');
      proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
      proxyReq.write(bodyData);
    }
  },
  onError: (err, req, res) => {
    logger.error('Auth service proxy error:', err);
    res.status(502).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Auth service is currently unavailable',
        timestamp: new Date().toISOString(),
        path: req.path,
      },
    });
  },
}));

// Protected routes - require JWT authentication
app.use('/api/users', authMiddleware, createProxyMiddleware({
  target: process.env.USER_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/users': '',
  },
  onProxyReq: (proxyReq, req: any, res) => {
    // Forward user info from JWT to microservice
    if (req.user) {
      proxyReq.setHeader('X-User-Id', req.user.sub);
      proxyReq.setHeader('X-User-Email', req.user.email);
      proxyReq.setHeader('X-User-Role', req.user.role);
    }
    // Re-add body if it was parsed
    if (req.body) {
      const bodyData = JSON.stringify(req.body);
      proxyReq.setHeader('Content-Type', 'application/json');
      proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
      proxyReq.write(bodyData);
    }
    logger.debug(`Proxying to user service: ${req.method} ${req.path}`);
  },
  onError: (err, req, res) => {
    logger.error('User service proxy error:', err);
    res.status(502).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'User service is currently unavailable',
        timestamp: new Date().toISOString(),
        path: req.path,
      },
    });
  },
}));

app.use('/api/payments', authMiddleware, createProxyMiddleware({
  target: process.env.PAYMENT_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: {
    '^/api/payments': '',
  },
  onProxyReq: (proxyReq, req: any, res) => {
    // Forward user info from JWT to microservice
    if (req.user) {
      proxyReq.setHeader('X-User-Id', req.user.sub);
      proxyReq.setHeader('X-User-Email', req.user.email);
      proxyReq.setHeader('X-User-Role', req.user.role);
    }
    // Re-add body if it was parsed
    if (req.body) {
      const bodyData = JSON.stringify(req.body);
      proxyReq.setHeader('Content-Type', 'application/json');
      proxyReq.setHeader('Content-Length', Buffer.byteLength(bodyData));
      proxyReq.write(bodyData);
    }
    logger.debug(`Proxying to payment service: ${req.method} ${req.path}`);
  },
  onError: (err, req, res) => {
    logger.error('Payment service proxy error:', err);
    res.status(502).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'Payment service is currently unavailable',
        timestamp: new Date().toISOString(),
        path: req.path,
      },
    });
  },
}));

// Body parsing for non-proxied routes (must be after all proxy routes)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint not found',
      timestamp: new Date().toISOString(),
      path: req.path,
    },
  });
});

// Error handling middleware (must be last)
app.use(errorMiddleware);

// Start server
app.listen(PORT, () => {
  logger.info(`🚀 API Gateway running on port ${PORT}`);
  logger.info(`📍 Environment: ${process.env.NODE_ENV}`);
  logger.info(`🔗 Auth Service: ${process.env.AUTH_SERVICE_URL}`);
  logger.info(`🔗 User Service: ${process.env.USER_SERVICE_URL}`);
  logger.info(`🔗 Payment Service: ${process.env.PAYMENT_SERVICE_URL}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

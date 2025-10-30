import { Router } from 'express';

export const healthRouter = Router();

/**
 * Health check endpoint
 * GET /health
 */
healthRouter.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'api-gateway',
    version: '0.1.0',
    uptime: process.uptime(),
  });
});

/**
 * Readiness check endpoint
 * GET /health/ready
 *
 * Verifica se o gateway está pronto para receber tráfego
 */
healthRouter.get('/ready', async (req, res) => {
  try {
    // Verificar conectividade com serviços (implementar checks reais)
    const dependencies = {
      'auth-service': 'up',
      'user-service': 'up',
      'payment-service': 'up',
      'redis': 'up',
    };

    const allHealthy = Object.values(dependencies).every(status => status === 'up');

    res.status(allHealthy ? 200 : 503).json({
      status: allHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'api-gateway',
      version: '0.1.0',
      dependencies,
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'api-gateway',
      error: 'Health check failed',
    });
  }
});

/**
 * Liveness check endpoint
 * GET /health/live
 *
 * Verifica se o processo está rodando
 */
healthRouter.get('/live', (req, res) => {
  res.json({
    status: 'alive',
    timestamp: new Date().toISOString(),
  });
});

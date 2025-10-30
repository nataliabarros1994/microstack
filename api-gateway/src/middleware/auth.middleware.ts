import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { logger } from '../utils/logger.js';

// JWT Payload type (temporarily inline until monorepo is configured)
interface JWTPayload {
  sub: string;
  email: string;
  role: string;
  iss: string;
  aud: string[];
  exp: number;
  iat: number;
}

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

/**
 * JWT Authentication Middleware
 *
 * Valida o token JWT em todas as requisições protegidas.
 * Adiciona os dados do usuário ao objeto req.user para uso downstream.
 */
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Extrair token do header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'No authorization header provided',
          timestamp: new Date().toISOString(),
          path: req.path,
        },
      });
      return;
    }

    // Validar formato "Bearer <token>"
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      res.status(401).json({
        error: {
          code: 'INVALID_TOKEN_FORMAT',
          message: 'Authorization header must be in format: Bearer <token>',
          timestamp: new Date().toISOString(),
          path: req.path,
        },
      });
      return;
    }

    const token = parts[1];

    // Verificar e decodificar JWT
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      logger.error('JWT_SECRET not configured');
      res.status(500).json({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Server configuration error',
          timestamp: new Date().toISOString(),
          path: req.path,
        },
      });
      return;
    }

    const decoded = jwt.verify(token, jwtSecret, {
      issuer: process.env.JWT_ISSUER || 'microstack-auth',
      audience: (process.env.JWT_AUDIENCE || 'web,mobile').split(','),
    }) as unknown as JWTPayload;

    // Adicionar usuário ao request
    req.user = decoded;

    logger.debug(`Authenticated user: ${req.user.email} (${req.user.role})`);

    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token has expired',
          timestamp: new Date().toISOString(),
          path: req.path,
        },
      });
      return;
    }

    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Token is invalid',
          timestamp: new Date().toISOString(),
          path: req.path,
        },
      });
      return;
    }

    logger.error('Auth middleware error:', error);
    res.status(500).json({
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Authentication error',
        timestamp: new Date().toISOString(),
        path: req.path,
      },
    });
  }
};

/**
 * Role-based authorization middleware factory
 *
 * @example
 * app.get('/admin', authMiddleware, requireRole(['admin']), handler);
 */
export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
          path: req.path,
        },
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        error: {
          code: 'FORBIDDEN',
          message: 'Insufficient permissions',
          timestamp: new Date().toISOString(),
          path: req.path,
        },
      });
      return;
    }

    next();
  };
};

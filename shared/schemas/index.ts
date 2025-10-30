/**
 * @microstack/shared - Tipos e schemas compartilhados
 *
 * Este módulo é a FONTE ÚNICA DA VERDADE para todos os tipos do MicroStack.
 * Todos os schemas Zod aqui devem ser usados tanto no TypeScript quanto
 * convertidos para Pydantic no Python.
 */

// User schemas
export * from './user.schema';

// Auth schemas
export * from './auth.schema';

// Payment schemas
export * from './payment.schema';

// Common schemas
export * from './common.schema';

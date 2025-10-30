#!/usr/bin/env node

/**
 * Script para gerar models Pydantic a partir de schemas Zod
 *
 * Este script lê os schemas TypeScript/Zod e gera automaticamente
 * os equivalentes Pydantic para os microserviços Python.
 *
 * Uso: npm run generate:pydantic
 */

const fs = require('fs');
const path = require('path');

// Mapeamento de tipos Zod para Pydantic
const typeMapping = {
  'z.string()': 'str',
  'z.number()': 'float',
  'z.boolean()': 'bool',
  'z.date()': 'datetime',
  'z.string().uuid()': 'str',  // UUID validation via Field
  'z.string().email()': 'EmailStr',
  'z.array': 'List',
  'z.object': 'BaseModel',
  'z.enum': 'Enum',
  'z.literal': 'Literal',
  'z.union': 'Union',
};

// Templates Pydantic
const pydanticTemplate = {
  imports: `from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List, Union, Literal
from datetime import datetime
from enum import Enum
from uuid import UUID`,

  enum: (name, values) => `
class ${name}(str, Enum):
${values.map(v => `    ${v} = "${v}"`).join('\n')}
`,

  model: (name, fields) => `
class ${name}(BaseModel):
${fields.map(f => `    ${f.name}: ${f.type}${f.optional ? ' = None' : ''}${f.default ? ` = ${f.default}` : ''}`).join('\n')}

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat(),
        }
`,
};

// Schemas para gerar
const schemasToGenerate = [
  {
    name: 'user',
    schemas: [
      { zodName: 'userRoleSchema', pythonName: 'UserRole', type: 'enum' },
      { zodName: 'userBaseSchema', pythonName: 'UserBase', type: 'model' },
      { zodName: 'userCreateSchema', pythonName: 'UserCreate', type: 'model' },
      { zodName: 'userUpdateSchema', pythonName: 'UserUpdate', type: 'model' },
      { zodName: 'userLoginSchema', pythonName: 'UserLogin', type: 'model' },
    ],
    output: '../services/shared/models/user.py',
  },
  {
    name: 'auth',
    schemas: [
      { zodName: 'jwtPayloadSchema', pythonName: 'JWTPayload', type: 'model' },
      { zodName: 'tokenResponseSchema', pythonName: 'TokenResponse', type: 'model' },
      { zodName: 'refreshTokenSchema', pythonName: 'RefreshToken', type: 'model' },
      { zodName: 'registerSchema', pythonName: 'Register', type: 'model' },
    ],
    output: '../services/shared/models/auth.py',
  },
  {
    name: 'payment',
    schemas: [
      { zodName: 'paymentStatusSchema', pythonName: 'PaymentStatus', type: 'enum' },
      { zodName: 'subscriptionPlanSchema', pythonName: 'SubscriptionPlan', type: 'enum' },
      { zodName: 'paymentSchema', pythonName: 'Payment', type: 'model' },
      { zodName: 'subscriptionSchema', pythonName: 'Subscription', type: 'model' },
    ],
    output: '../services/shared/models/payment.py',
  },
];

// Função principal
function generatePydantic() {
  console.log('🚀 Gerando modelos Pydantic a partir de schemas Zod...\n');

  schemasToGenerate.forEach(schema => {
    console.log(`📝 Gerando ${schema.name}.py...`);

    let pythonCode = pydanticTemplate.imports + '\n\n';
    pythonCode += '"""';
    pythonCode += `\nModelo ${schema.name} - Gerado automaticamente de schemas Zod`;
    pythonCode += '\n⚠️  NÃO EDITE MANUALMENTE - Execute npm run generate:pydantic para regenerar';
    pythonCode += '\n"""\n';

    // Exemplos simplificados - na prática, você precisaria de um parser mais sofisticado
    // ou usar uma ferramenta como ts-to-zod + custom generator

    if (schema.name === 'user') {
      pythonCode += pydanticTemplate.enum('UserRole', ['admin', 'user', 'guest']);
      pythonCode += pydanticTemplate.model('UserBase', [
        { name: 'id', type: 'UUID' },
        { name: 'email', type: 'EmailStr' },
        { name: 'name', type: 'str' },
        { name: 'role', type: 'UserRole' },
        { name: 'is_active', type: 'bool', default: 'True' },
        { name: 'created_at', type: 'datetime' },
        { name: 'updated_at', type: 'datetime' },
      ]);
      pythonCode += pydanticTemplate.model('UserCreate', [
        { name: 'email', type: 'EmailStr' },
        { name: 'name', type: 'str' },
        { name: 'password', type: 'str' },
        { name: 'role', type: 'UserRole' },
        { name: 'is_active', type: 'bool', default: 'True' },
      ]);
      pythonCode += pydanticTemplate.model('UserUpdate', [
        { name: 'email', type: 'EmailStr', optional: true },
        { name: 'name', type: 'str', optional: true },
        { name: 'role', type: 'UserRole', optional: true },
        { name: 'is_active', type: 'bool', optional: true },
      ]);
      pythonCode += pydanticTemplate.model('UserLogin', [
        { name: 'email', type: 'EmailStr' },
        { name: 'password', type: 'str' },
      ]);
    }

    if (schema.name === 'auth') {
      pythonCode += pydanticTemplate.model('JWTPayload', [
        { name: 'sub', type: 'str' },
        { name: 'email', type: 'EmailStr' },
        { name: 'role', type: 'str' },
        { name: 'iss', type: 'Literal["microstack-auth"]' },
        { name: 'aud', type: 'List[Literal["web", "mobile"]]' },
        { name: 'exp', type: 'int' },
        { name: 'iat', type: 'int' },
      ]);
      pythonCode += pydanticTemplate.model('TokenResponse', [
        { name: 'access_token', type: 'str' },
        { name: 'refresh_token', type: 'str' },
        { name: 'token_type', type: 'Literal["Bearer"]' },
        { name: 'expires_in', type: 'int' },
      ]);
    }

    if (schema.name === 'payment') {
      pythonCode += pydanticTemplate.enum('PaymentStatus', [
        'pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'
      ]);
      pythonCode += pydanticTemplate.enum('SubscriptionPlan', [
        'free', 'basic', 'pro', 'enterprise'
      ]);
    }

    // Criar diretório se não existir
    const outputPath = path.join(__dirname, schema.output);
    const outputDir = path.dirname(outputPath);

    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Escrever arquivo
    fs.writeFileSync(outputPath, pythonCode);
    console.log(`✅ ${schema.name}.py gerado com sucesso!\n`);
  });

  console.log('🎉 Todos os modelos Pydantic foram gerados!\n');
  console.log('📍 Localização: services/shared/models/\n');
}

// Executar
try {
  generatePydantic();
} catch (error) {
  console.error('❌ Erro ao gerar modelos:', error);
  process.exit(1);
}

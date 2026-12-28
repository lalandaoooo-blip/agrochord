import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { resolve } from 'node:path';
import { AppModule } from './app.module';
import { BetterAuthService } from './auth/better-auth.service';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import type { ValidatedEnv } from './config/env.validation';

function bigIntJsonReplacer(_key: string, value: unknown): unknown {
  if (typeof value === 'bigint') {
    const asNumber = Number(value);
    return Number.isSafeInteger(asNumber) ? asNumber : value.toString();
  }
  return value;
}

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bodyParser: false });
  const configService =
    app.get<ConfigService<ValidatedEnv, true>>(ConfigService);
  const betterAuthService = app.get(BetterAuthService);

  const corsOriginsRaw = configService.get('CORS_ORIGINS', { infer: true });
  const allowedOrigins = Array.from(
    new Set([
      'https://agrochord.com',
      'https://www.agrochord.com',
      'https://admin.agrochord.com',
      ...corsOriginsRaw
        .split(',')
        .map((origin) => origin.trim())
        .filter((origin) => origin.length > 0),
    ]),
  );

  const expressApp = app.getHttpAdapter().getInstance() as Express;
  expressApp.set('trust proxy', 1);
  expressApp.set('json replacer', bigIntJsonReplacer);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  // Mount Better Auth before Express body parsers so it reads raw request streams directly
  expressApp.use(
    '/api/auth/*splat',
    (
      request: express.Request,
      _response: express.Response,
      next: express.NextFunction,
    ) => {
      if (typeof request.ip === 'string' && request.ip.length > 0) {
        request.headers['x-client-ip'] = request.ip;
      }
      next();
    },
  );
  expressApp.all('/api/auth/*splat', betterAuthService.getNodeHandler());

  expressApp.use(express.json({ limit: '8mb' }));
  expressApp.use(express.urlencoded({ extended: true, limit: '8mb' }));
  expressApp.use('/uploads', express.static(resolve(process.cwd(), 'uploads')));

  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new GlobalExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Agrochord API')
    .setDescription('Agricultural asset investment and trading marketplace API')
    .setVersion('0.0.1')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, swaggerDocument);

  const port = configService.get('PORT', { infer: true });
  await app.listen(port, '0.0.0.0');
}

void bootstrap();

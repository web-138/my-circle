import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './core/http-exception.filter';
import { IdempotencyInterceptor } from './core/idempotency.interceptor';

let cachedExpressInstance: any = null;

async function getServerlessApp() {
  if (cachedExpressInstance) {
    return cachedExpressInstance;
  }
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: true,
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id', 'Idempotency-Key'],
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
  });
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new IdempotencyInterceptor());
  await app.init();
  cachedExpressInstance = app.getHttpAdapter().getInstance();
  return cachedExpressInstance;
}

export default async function handler(req: any, res: any) {
  if (req.url === '/' || req.url === '') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ service: 'mycircle-api', status: 'ok', docs: '/api/v1/circles/health' }));
    return;
  }
  const instance = await getServerlessApp();
  return instance(req, res);
}

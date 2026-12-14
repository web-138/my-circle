import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './core/http-exception.filter';
import { IdempotencyInterceptor } from './core/idempotency.interceptor';

try {
  (process as any).loadEnvFile?.();
} catch {
  // .env is optional when environment variables are injected by the runtime
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors();
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new IdempotencyInterceptor());
  await app.listen(process.env.PORT || 3001);
}
bootstrap();

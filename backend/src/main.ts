import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AllExceptionsFilter } from './common/fiters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // FORMAT RESPONSE SUCCESS
  app.useGlobalInterceptors(new TransformInterceptor());

  // FORMAT RESPONSE ERROR
  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(3000);
}
void bootstrap();

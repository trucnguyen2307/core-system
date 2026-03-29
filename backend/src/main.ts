import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { appConfig } from './configs/app.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  /**
   * CORS CONFIGURATION
   * Origins are managed in src/configs/app.config.ts
   * which reads from the FRONTEND_URL variable in your .env file.
   */
  const allowedOrigins = appConfig.server.frontendUrl
    .split(',')
    .map((url) => url.trim());

  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS policy'));
      }
    },
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // FORMAT RESPONSE SUCCESS
  app.useGlobalInterceptors(new TransformInterceptor());

  // FORMAT RESPONSE ERROR
  app.useGlobalFilters(new AllExceptionsFilter());

  await app.listen(appConfig.server.port);
}
void bootstrap();

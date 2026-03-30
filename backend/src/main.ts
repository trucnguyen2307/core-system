import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { ServerConfig } from './config/server.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const serverConfig = configService.getOrThrow<ServerConfig>('server');

  const allowedOrigins = serverConfig.frontendUrl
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

  await app.listen(serverConfig.port);
}
void bootstrap();

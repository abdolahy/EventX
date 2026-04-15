import { NestFactory } from '@nestjs/core';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  const microserviceHost = config.get<string>('BACKEND_MS_HOST', '0.0.0.0');
  const microservicePort = Number(config.get<string>('BACKEND_MS_PORT', '4010'));

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: { host: microserviceHost, port: microservicePort },
  });

  // Security — disable CSP for dev (static frontend uses script tags)
  app.use(helmet({ contentSecurityPolicy: false }));
  app.enableCors({ origin: '*', credentials: true });

  // Global prefix (exclude /metrics for Prometheus scraping)
  app.setGlobalPrefix('api/v1', {
    exclude: ['metrics'],
  });

  // DTO validation (class-validator)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Swagger
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Evento API')
    .setDescription('Evento — Multi-user event platform')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = config.get<number>('PORT', 4000);
  await app.startAllMicroservices();
  await app.listen(port, '0.0.0.0');
  logger.log(`🚀 Backend running on http://0.0.0.0:${port}`);
  logger.log(`📄 Swagger docs at http://0.0.0.0:${port}/api/docs`);
  logger.log(
    `🔌 Backend TCP microservice listening on ${microserviceHost}:${microservicePort}`,
  );
}

bootstrap();

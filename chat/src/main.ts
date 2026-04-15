import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { ChatModule } from './chat.module';

async function bootstrap() {
  const logger = new Logger('ChatService');
  const app = await NestFactory.create(ChatModule);
  const config = app.get(ConfigService);

  const microserviceHost = config.get<string>('CHAT_MS_HOST', '0.0.0.0');
  const microservicePort = Number(config.get<string>('CHAT_MS_PORT', '4011'));

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: { host: microserviceHost, port: microservicePort },
  });

  app.enableCors({ origin: true });

  const port = Number(config.get<string>('CHAT_PORT', '4001'));
  await app.startAllMicroservices();
  await app.listen(port, '0.0.0.0');

  logger.log(`Chat WebSocket service running on port ${port}`);
  logger.log(
    `Chat TCP microservice listening on ${microserviceHost}:${microservicePort}`,
  );
}

bootstrap();

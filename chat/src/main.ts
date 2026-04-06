import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { ChatModule } from './chat.module';

async function bootstrap() {
  const logger = new Logger('ChatService');
  const app = await NestFactory.create(ChatModule);

  app.enableCors({ origin: true });

  const port = process.env.CHAT_PORT || 4001;
  await app.listen(port);

  logger.log(`Chat WebSocket service running on port ${port}`);
}

bootstrap();

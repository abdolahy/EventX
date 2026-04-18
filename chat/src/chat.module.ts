import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { PrismaModule } from './prisma/prisma.module';
import { HealthController } from './health.controller';
import {
  DirectMessagesController,
  DirectMessageController,
} from './direct-messages.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule],
  controllers: [
    HealthController,
    DirectMessagesController,
    DirectMessageController,
  ],
  providers: [ChatGateway, ChatService],
})
export class ChatModule {}

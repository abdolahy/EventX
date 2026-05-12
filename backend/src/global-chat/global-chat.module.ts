import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PrismaModule } from '../prisma/prisma.module';
import { GlobalChatGateway } from './global-chat.gateway';

@Module({
  imports: [AuthModule, PrismaModule],
  providers: [GlobalChatGateway],
})
export class GlobalChatModule {}

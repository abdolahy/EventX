import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { FriendsController } from './friends.controller';
import { FriendsService } from './friends.service';
import { DirectMessagesService } from './direct-messages.service';
import { DirectMessagesController } from './direct-messages.controller';
import { NotificationsModule } from '../notifications/notifications.module';
import { OnlinePresenceService } from './online-presence.service';

@Module({
  imports: [NotificationsModule, HttpModule],
  controllers: [FriendsController, DirectMessagesController],
  providers: [FriendsService, DirectMessagesService, OnlinePresenceService],
  exports: [FriendsService, DirectMessagesService],
})
export class FriendsModule {}
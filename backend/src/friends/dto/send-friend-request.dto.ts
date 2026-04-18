import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendFriendRequestDto {
  @ApiProperty({ description: 'ID of the user to send friend request to' })
  @IsUUID()
  receiverId: string;
}
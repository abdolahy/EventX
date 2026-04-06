import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateDirectMessageDto {
  @ApiProperty({ example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f' })
  @IsUUID()
  senderId: string;

  @ApiProperty({ example: '7f5d8060-d5c9-4d9c-bf3f-8f4aa8788706' })
  @IsUUID()
  receiverId: string;

  @ApiProperty({ example: 'Hey! Want to collaborate on the next event?' })
  @IsString()
  @MaxLength(2000)
  content: string;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: '6e3fbe86-99f2-4f5c-9f7a-6ab1f6fdf0b9' })
  @IsUUID()
  eventId: string;

  @ApiProperty({
    example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f',
    description: 'Authenticated user id.',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({ example: 'Looking forward to this event!' })
  @IsString()
  @MaxLength(1000)
  content: string;

  @ApiPropertyOptional({
    example: 'b20fa90b-6e99-4352-becb-0040da80d77e',
    description: 'Parent comment id for threaded replies.',
  })
  @IsOptional()
  @IsUUID()
  parentId?: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength } from 'class-validator';

export class UpdateCommentDto {
  @ApiProperty({
    example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f',
    description: 'Authenticated user id.',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({ example: 'Updated comment text' })
  @IsString()
  @MaxLength(1000)
  content: string;
}

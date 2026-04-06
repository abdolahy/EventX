import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class DeleteCommentQueryDto {
  @ApiProperty({
    example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f',
    description: 'User attempting to delete the comment.',
  })
  @IsUUID()
  userId: string;
}

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class DeleteCommentQueryDto {
  @ApiPropertyOptional({
    example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f',
    description: 'User attempting to delete the comment (fallback when no JWT).',
  })
  @IsOptional()
  @IsUUID()
  userId?: string;
}

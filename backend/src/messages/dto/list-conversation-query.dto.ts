import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class ListConversationQueryDto {
  @ApiProperty({ example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f' })
  @IsUUID()
  userId: string;

  @ApiProperty({ example: '7f5d8060-d5c9-4d9c-bf3f-8f4aa8788706' })
  @IsUUID()
  otherUserId: string;

  @ApiPropertyOptional({ example: 100, minimum: 1, maximum: 200 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(200)
  limit?: number;
}

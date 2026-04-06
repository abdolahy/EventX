import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class UserIdQueryDto {
  @ApiProperty({
    example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f',
    description: 'Target user id.',
  })
  @IsUUID()
  userId: string;
}

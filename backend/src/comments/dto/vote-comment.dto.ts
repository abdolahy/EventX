import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsUUID } from 'class-validator';

export class VoteCommentDto {
  @ApiProperty({
    example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f',
    description: 'Authenticated user id.',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    example: 1,
    description: '1 for upvote, -1 for downvote, 0 to clear vote.',
  })
  @IsIn([-1, 0, 1])
  value: number;
}

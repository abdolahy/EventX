import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';

export class VoteCommentDto {
  @ApiProperty({
    example: 1,
    description: '1 for upvote, -1 for downvote, 0 to clear vote.',
  })
  @IsIn([-1, 0, 1])
  value: number;
}

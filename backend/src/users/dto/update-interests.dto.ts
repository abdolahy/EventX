import { ArrayMaxSize, ArrayMinSize, ArrayUnique, IsArray, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateInterestsDto {
  @ApiProperty({
    description: 'Array of interest IDs to associate with the user',
    example: ['uuid-1', 'uuid-2'],
  })
  @IsArray()
  @ArrayUnique()
  @ArrayMinSize(3)
  @ArrayMaxSize(5)
  @IsUUID('4', { each: true })
  interestIds: string[];
}

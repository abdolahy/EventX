import { ApiProperty } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty({ description: 'Unused — userId is taken from the authenticated user JWT', required: false })
  userId?: string;
}

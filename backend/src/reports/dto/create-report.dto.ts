import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MaxLength } from 'class-validator';

export class CreateReportDto {
  @ApiProperty({ example: '2fb6f8d2-4ba9-4b95-a14f-57e8a03f5d4f' })
  @IsUUID()
  reporterUserId: string;

  @ApiProperty({ example: 'Harassment / abusive language' })
  @IsString()
  @MaxLength(1000)
  reason: string;
}

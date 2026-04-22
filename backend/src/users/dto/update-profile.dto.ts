import { IsString, IsOptional, MaxLength, IsUrl, IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiProperty({ example: 'john_doe', description: 'Username is mandatory and unique' })
  @IsNotEmpty({ message: 'Username is required' })
  @IsString()
  @MaxLength(30)
  username: string;

  @ApiPropertyOptional({ example: 'John' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  lastName?: string;

  @ApiPropertyOptional({ example: false, description: 'Make profile private - only friends can view full profile' })
  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean;

}

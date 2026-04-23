import {
  IsNotEmpty,
  IsBoolean,
  IsEmail,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'john_doe' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(30)
  @Matches(/^[A-Za-z0-9_]+$/, {
    message:
      'username must contain only letters, numbers, and underscores',
  })
  username: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  password: string;

  @ApiProperty({ example: 'John' })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  @IsString()
  @MinLength(1)
  @MaxLength(50)
  lastName: string;

  @ApiProperty({
    example: false,
    required: false,
    description: 'Set true for organization signups',
  })
  @IsOptional()
  @IsBoolean()
  isOrganizer?: boolean;

  @ApiPropertyOptional({ example: 'Chess Club' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  organizationName?: string;

  @ApiPropertyOptional({ example: 'Club for chess lovers on campus' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  organizationDescription?: string;
}

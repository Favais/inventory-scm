import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsEmail()
  @ApiProperty({
    example: 'user@example.com',
    description: 'The email address of the user',
  })
  email: string;

  @IsString()
  @MinLength(8)
  @ApiProperty({
    example: 'StrongP@ssw0rd',
    description: 'The password of the user',
    minLength: 8,
  })
  password: string;

  @IsBoolean()
  @ApiProperty({
    example: true,
    description: 'Whether to remember the user for future logins',
    required: false,
    default: false,
  })
  rememberMe?: boolean;
}

import { ApiProperty } from '@nestjs/swagger';
export class LogoutResponseDto {
  @ApiProperty({ example: true, description: 'Whether the logout succeeded' })
  success!: boolean;

  @ApiProperty({ example: 'Logged out successfully' })
  message!: string;
}

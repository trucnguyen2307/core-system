import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { AccountStatus } from 'src/common/enums/account-status.enum';

export class UpdateStaffDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({ example: 'newpassword123' })
  @IsString()
  @IsOptional()
  password?: string;

  @ApiProperty({
    example: 2,
    description: 'ID của role mới nếu muốn đổi role cho staff',
  })
  @IsNumber()
  @IsOptional()
  roleId?: number;

  @ApiProperty({
    example: 2,
    description: 'ID của role (snake_case) nếu muốn đổi role cho staff',
    required: false,
  })
  @IsNumber()
  @IsOptional()
  role_id?: number;

  @ApiProperty({ example: AccountStatus.ACTIVE, enum: AccountStatus })
  @IsEnum(AccountStatus)
  @IsOptional()
  status?: AccountStatus;
}

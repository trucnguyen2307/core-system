import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { StaffStatus } from 'src/common/enums/staff-status.enum';

export class UpdateStaffDto {
  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  id: number;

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

  @ApiProperty({ example: StaffStatus.ACTIVE, enum: StaffStatus })
  @IsEnum(StaffStatus)
  @IsOptional()
  status?: StaffStatus;
}

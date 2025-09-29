import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsUUID, Min } from 'class-validator';

export class CreatePlaneDto {
  @ApiProperty({ example: 'Airbus A320' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'A320-NEO' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000004' })
  @IsUUID()
  companyId: string;

  @ApiProperty({ example: 150 })
  @IsNumber()
  @Min(0)
  totalSeats: number;

  @ApiProperty({ example: 120 })
  @IsNumber()
  @Min(0)
  economySeats: number;

  @ApiProperty({ example: 24 })
  @IsNumber()
  @Min(0)
  businessSeats: number;

  @ApiProperty({ example: 6 })
  @IsNumber()
  @Min(0)
  vipSeats: number;
}

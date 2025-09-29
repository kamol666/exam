import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateAirportDto {
  @ApiProperty({ example: 'Tashkent International Airport' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'TAS' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000011' })
  @IsUUID()
  cityId: string;
}

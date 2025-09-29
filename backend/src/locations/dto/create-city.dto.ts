import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class CreateCityDto {
  @ApiProperty({ example: 'Tashkent' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000010' })
  @IsUUID()
  countryId: string;
}

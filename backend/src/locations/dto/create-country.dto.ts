import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class CreateCountryDto {
  @ApiProperty({ example: 'Uzbekistan' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'UZ' })
  @IsString()
  code: string;
}

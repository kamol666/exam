import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsOptional, IsUUID, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

import { PassengerDto } from './passenger.dto';

export class CreateBookingDto {
  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000100' })
  @IsUUID()
  flightId: string;

  @ApiProperty({ type: [PassengerDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PassengerDto)
  passengers: PassengerDto[];

  @ApiProperty({ required: false, example: 0 })
  @IsOptional()
  @Min(0)
  usePoints?: number;
}

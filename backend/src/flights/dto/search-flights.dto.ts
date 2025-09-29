import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsDateString, IsEnum, IsOptional, IsUUID } from 'class-validator';

import { TravelClass } from '../../tickets/dto/travel-class.enum';

export class SearchFlightsDto {
  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000001' })
  @IsUUID()
  fromAirportId: string;

  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000002' })
  @IsUUID()
  toAirportId: string;

  @ApiProperty({ example: '2024-05-12' })
  @IsDateString()
  departureDate: string;

  @ApiProperty({ required: false, example: '2024-05-20' })
  @IsOptional()
  @IsDateString()
  returnDate?: string;

  @ApiProperty({ enum: TravelClass, required: false })
  @IsOptional()
  @IsEnum(TravelClass)
  travelClass?: TravelClass;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  @IsBoolean()
  roundTrip?: boolean;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

import { TravelClass } from '../../tickets/dto/travel-class.enum';

export class PassengerDto {
  @ApiProperty({ example: 'Bobur Akbarov' })
  @IsString()
  fullName: string;

  @ApiProperty({ enum: TravelClass })
  @IsEnum(TravelClass)
  travelClass: TravelClass;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsUUID()
  seatId?: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsUUID } from 'class-validator';

import { TravelClass } from './travel-class.enum';

export class ChangeSeatDto {
  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000900' })
  @IsUUID()
  seatId: string;

  @ApiProperty({ enum: TravelClass })
  @IsEnum(TravelClass)
  travelClass: TravelClass;
}

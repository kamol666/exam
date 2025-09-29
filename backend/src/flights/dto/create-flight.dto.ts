import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsNumber, IsString, IsUUID, Min } from 'class-validator';

export class CreateFlightDto {
  @ApiProperty({ example: 'HY-201' })
  @IsString()
  flightNumber: string;

  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000001' })
  @IsUUID()
  departureAirportId: string;

  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000002' })
  @IsUUID()
  arrivalAirportId: string;

  @ApiProperty({ example: '2024-05-12T08:00:00.000Z' })
  @IsDateString()
  departureTime: string;

  @ApiProperty({ example: '2024-05-12T12:40:00.000Z' })
  @IsDateString()
  arrivalTime: string;

  @ApiProperty({ example: 'c0a80101-0000-0000-0000-000000000003' })
  @IsUUID()
  planeId: string;

  @ApiProperty({ example: 1250000 })
  @IsNumber()
  @Min(0)
  basePrice: number;

  @ApiProperty({ example: 20 })
  @IsNumber()
  @Min(0)
  economySeats: number;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(0)
  businessSeats: number;

  @ApiProperty({ example: 4 })
  @IsNumber()
  @Min(0)
  vipSeats: number;
}

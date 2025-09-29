import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

import { LoyaltyTransactionType } from '../../common/enums/loyalty-transaction-type.enum';

export class AdjustPointsDto {
  @ApiProperty({ example: 100 })
  @IsInt()
  @Min(1)
  points: number;

  @ApiProperty({ enum: LoyaltyTransactionType, example: LoyaltyTransactionType.ADJUST })
  @IsEnum(LoyaltyTransactionType)
  type: LoyaltyTransactionType;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  description?: string;
}

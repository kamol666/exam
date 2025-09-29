import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { AdjustPointsDto } from './dto/adjust-points.dto';
import { RedeemPointsDto } from './dto/redeem-points.dto';
import { LoyaltyService } from './loyalty.service';

@ApiTags('loyalty')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('loyalty')
export class LoyaltyController {
  constructor(private readonly loyaltyService: LoyaltyService) {}

  @Get('me')
  getMyAccount(@CurrentUser() user: { userId: string }) {
    return this.loyaltyService.getAccount(user.userId);
  }

  @Get('me/transactions')
  getMyTransactions(@CurrentUser() user: { userId: string }) {
    return this.loyaltyService.getTransactions(user.userId);
  }

  @Post('redeem')
  redeem(@CurrentUser() user: { userId: string }, @Body() dto: RedeemPointsDto) {
    return this.loyaltyService.redeemPoints(user.userId, dto.points, 'User redeem');
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Post('adjust/:userId')
  adjust(@Param('userId') userId: string, @Body() dto: AdjustPointsDto) {
    return this.loyaltyService.adjustPoints(userId, dto);
  }
}

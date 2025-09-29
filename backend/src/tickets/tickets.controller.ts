import { Body, Controller, ForbiddenException, Get, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { ChangeSeatDto } from './dto/change-seat.dto';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto';
import { TicketsService } from './tickets.service';

@ApiTags('tickets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Get('booking/:bookingId')
  findByBooking(@Param('bookingId') bookingId: string) {
    return this.ticketsService.findByBooking(bookingId);
  }

  @Patch(':id/seat')
  async changeSeat(
    @Param('id') id: string,
    @Body() dto: ChangeSeatDto,
    @CurrentUser() user: { userId: string; role: Role },
  ) {
    const ticket = await this.ticketsService.findOne(id);
    if (user.role === Role.USER && ticket.booking.userId !== user.userId) {
      throw new ForbiddenException('Access denied');
    }
    return this.ticketsService.changeSeat(id, dto);
  }

  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateTicketStatusDto) {
    return this.ticketsService.updateStatus(id, dto);
  }

  @Patch(':id/cancel')
  async cancel(@Param('id') id: string, @CurrentUser() user: { userId: string; role: Role }) {
    const ticket = await this.ticketsService.findOne(id);
    if (user.role === Role.USER && ticket.booking.userId !== user.userId) {
      throw new ForbiddenException('Access denied');
    }
    return this.ticketsService.cancel(id);
  }
}

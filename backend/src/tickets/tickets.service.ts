import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { TicketStatus } from '../common/enums/ticket-status.enum';

import { PrismaService } from '../prisma/prisma.service';
import { ChangeSeatDto } from './dto/change-seat.dto';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) { }

  findByBooking(bookingId: string) {
    return this.prisma.ticket.findMany({
      where: { bookingId },
      include: { seat: true },
    });
  }

  async findOne(id: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: { seat: true, booking: true },
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }
    return ticket;
  }

  async changeSeat(ticketId: string, dto: ChangeSeatDto) {
    return this.prisma.$transaction(async (tx) => {
      const ticket = await tx.ticket.findUnique({
        where: { id: ticketId },
        include: {
          booking: {
            include: {
              flight: {
                include: {
                  plane: { include: { seats: true } },
                },
              },
            },
          },
          seat: true,
        },
      });

      if (!ticket) {
        throw new NotFoundException('Ticket not found');
      }

      const flight = ticket.booking.flight;
      const seat = await tx.seat.findUnique({ where: { id: dto.seatId } });
      if (!seat || seat.planeId !== flight.planeId) {
        throw new BadRequestException('Seat is not available on this flight');
      }
      if (seat.travelClass !== dto.travelClass) {
        throw new BadRequestException('Seat class mismatch');
      }
      if (seat.travelClass !== ticket.travelClass) {
        throw new BadRequestException('Cannot change seat to a different class');
      }

      const occupied = await tx.ticket.findFirst({
        where: {
          id: { not: ticketId },
          seatId: dto.seatId,
          booking: { flightId: flight.id },
          status: { in: [TicketStatus.RESERVED, TicketStatus.CONFIRMED, TicketStatus.CHECKED_IN] },
        },
      });
      if (occupied) {
        throw new BadRequestException('Seat already taken');
      }

      return tx.ticket.update({
        where: { id: ticketId },
        data: { seatId: dto.seatId },
        include: { seat: true },
      });
    });
  }

  async updateStatus(id: string, dto: UpdateTicketStatusDto) {
    await this.ensureTicket(id);
    return this.prisma.ticket.update({
      where: { id },
      data: { status: dto.status },
      include: { seat: true },
    });
  }

  async cancel(id: string) {
    const ticket = await this.ensureTicket(id);
    if (ticket.status === TicketStatus.CANCELLED) {
      return ticket;
    }
    return this.prisma.ticket.update({
      where: { id },
      data: { status: TicketStatus.CANCELLED },
      include: { seat: true },
    });
  }

  private async ensureTicket(id: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: { seat: true },
    });
    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }
    return ticket;
  }
}

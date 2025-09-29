import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { LoyaltyTransactionType } from '../common/enums/loyalty-transaction-type.enum';
import { TicketStatus } from '../common/enums/ticket-status.enum';
import { TravelClass } from '../common/enums/travel-class.enum';

import { LoyaltyService } from '../loyalty/loyalty.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingStatusDto } from './dto/update-booking-status.dto';

const CLASS_MULTIPLIERS: Record<TravelClass, number> = {
  [TravelClass.ECONOMY]: 1,
  [TravelClass.BUSINESS]: 1.6,
  [TravelClass.VIP]: 2.2,
};

const POINT_VALUE = 10000; // 1 point equals 10 000 currency units
const POINT_EARN_DIVISOR = 100000; // earn 1 point per 100 000 currency units spent

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService, private readonly loyaltyService: LoyaltyService) { }

  async create(userId: string, dto: CreateBookingDto) {
    if (dto.passengers.length === 0) {
      throw new BadRequestException('At least one passenger required');
    }

    return this.prisma.$transaction(async (tx) => {
      const flight = await tx.flight.findUnique({
        where: { id: dto.flightId },
        include: {
          plane: { include: { seats: true } },
        },
      });

      if (!flight || flight.isCancelled) {
        throw new NotFoundException('Flight is unavailable');
      }

      const classCounts: Record<TravelClass, number> = {
        [TravelClass.ECONOMY]: 0,
        [TravelClass.BUSINESS]: 0,
        [TravelClass.VIP]: 0,
      };

      for (const passenger of dto.passengers) {
        classCounts[passenger.travelClass] += 1;
      }

      if (classCounts[TravelClass.ECONOMY] > flight.availableEconomy) {
        throw new BadRequestException('Not enough economy seats available');
      }
      if (classCounts[TravelClass.BUSINESS] > flight.availableBusiness) {
        throw new BadRequestException('Not enough business seats available');
      }
      if (classCounts[TravelClass.VIP] > flight.availableVip) {
        throw new BadRequestException('Not enough VIP seats available');
      }

      const planeSeats = new Map(flight.plane.seats.map((seat) => [seat.id, seat]));
      let totalPrice = 0;

      const ticketsPayload = [] as {
        seatId?: string;
        passenger: string;
        travelClass: TravelClass;
        price: number;
      }[];

      for (const passenger of dto.passengers) {
        const multiplier = CLASS_MULTIPLIERS[passenger.travelClass];
        const price = Math.round(flight.basePrice * multiplier);
        totalPrice += price;

        if (passenger.seatId) {
          const seat = planeSeats.get(passenger.seatId);
          if (!seat) {
            throw new BadRequestException(`Seat ${passenger.seatId} does not belong to this flight`);
          }
          if (seat.travelClass !== passenger.travelClass) {
            throw new BadRequestException('Seat class mismatch');
          }
          const existingTicket = await tx.ticket.findFirst({
            where: {
              seatId: passenger.seatId,
              booking: { flightId: flight.id },
              status: { in: [TicketStatus.RESERVED, TicketStatus.CONFIRMED, TicketStatus.CHECKED_IN] },
            },
          });
          if (existingTicket) {
            throw new BadRequestException('Seat already taken');
          }
        }

        ticketsPayload.push({
          seatId: passenger.seatId,
          passenger: passenger.fullName,
          travelClass: passenger.travelClass,
          price,
        });
      }

      let redeemedAmount = 0;
      let redeemedPoints = 0;
      if (dto.usePoints && dto.usePoints > 0) {
        const maxRedeemablePoints = Math.min(dto.usePoints, Math.floor(totalPrice / POINT_VALUE));
        if (maxRedeemablePoints > 0) {
          await this.loyaltyService.redeemPoints(
            userId,
            maxRedeemablePoints,
            'Booking redemption',
            undefined,
            tx,
          );
          redeemedPoints = maxRedeemablePoints;
          redeemedAmount = redeemedPoints * POINT_VALUE;
          totalPrice -= redeemedAmount;
        }
      }

      const booking = await tx.booking.create({
        data: {
          userId,
          flightId: flight.id,
          status: BookingStatus.CONFIRMED,
          totalPrice,
          passengersCount: dto.passengers.length,
          referenceCode: this.generateReferenceCode(),
        },
      });

      for (const ticket of ticketsPayload) {
        const discountPerPassenger = redeemedAmount > 0 ? Math.floor(redeemedAmount / dto.passengers.length) : 0;
        await tx.ticket.create({
          data: {
            bookingId: booking.id,
            passenger: ticket.passenger,
            travelClass: ticket.travelClass,
            seatId: ticket.seatId,
            price: Math.max(0, ticket.price - discountPerPassenger),
            status: TicketStatus.CONFIRMED,
          },
        });
      }

      await tx.flight.update({
        where: { id: flight.id },
        data: {
          availableEconomy: { decrement: classCounts[TravelClass.ECONOMY] },
          availableBusiness: { decrement: classCounts[TravelClass.BUSINESS] },
          availableVip: { decrement: classCounts[TravelClass.VIP] },
        },
      });

      const pointsEarned = Math.max(0, Math.floor(totalPrice / POINT_EARN_DIVISOR));
      if (pointsEarned > 0) {
        await this.loyaltyService.earnPoints(userId, pointsEarned, 'Flight booking reward', booking.id, tx);
      }

      if (redeemedPoints > 0) {
        await tx.loyaltyTransaction.updateMany({
          where: { bookingId: null, account: { userId }, type: LoyaltyTransactionType.REDEEM, description: 'Booking redemption' },
          data: { bookingId: booking.id },
        });
      }

      return tx.booking.findUnique({
        where: { id: booking.id },
        include: this.defaultBookingInclude,
      });
    });
  }

  findMyBookings(userId: string) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: this.defaultBookingInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: this.defaultBookingInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: this.defaultBookingInclude,
    });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    return booking;
  }

  async updateStatus(id: string, dto: UpdateBookingStatusDto) {
    await this.ensureBooking(id);
    return this.prisma.booking.update({
      where: { id },
      data: { status: dto.status },
      include: this.defaultBookingInclude,
    });
  }

  async cancel(id: string, userId: string) {
    return this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id },
        include: {
          flight: true,
          tickets: true,
        },
      });
      if (!booking) {
        throw new NotFoundException('Booking not found');
      }
      if (booking.userId !== userId) {
        throw new BadRequestException('You can only cancel your own booking');
      }
      if (booking.status === BookingStatus.CANCELLED) {
        return booking;
      }

      const classCounts: Record<TravelClass, number> = {
        [TravelClass.ECONOMY]: 0,
        [TravelClass.BUSINESS]: 0,
        [TravelClass.VIP]: 0,
      };

      for (const ticket of booking.tickets) {
        classCounts[ticket.travelClass] += 1;
        await tx.ticket.update({
          where: { id: ticket.id },
          data: { status: TicketStatus.CANCELLED },
        });
      }

      await tx.flight.update({
        where: { id: booking.flightId },
        data: {
          availableEconomy: { increment: classCounts[TravelClass.ECONOMY] },
          availableBusiness: { increment: classCounts[TravelClass.BUSINESS] },
          availableVip: { increment: classCounts[TravelClass.VIP] },
        },
      });

      const account = await tx.loyaltyAccount.findUnique({ where: { userId } });
      const deduction = Math.min(
        account?.points ?? 0,
        Math.max(0, Math.floor(booking.totalPrice / POINT_EARN_DIVISOR)),
      );
      if (account && deduction > 0) {
        const updatedPoints = account.points - deduction;
        await tx.loyaltyAccount.update({
          where: { id: account.id },
          data: { points: updatedPoints, tier: this.loyaltyService.calculateTier(updatedPoints) },
        });
        await tx.loyaltyTransaction.create({
          data: {
            accountId: account.id,
            type: LoyaltyTransactionType.ADJUST,
            points: -deduction,
            description: 'Booking cancelled',
            bookingId: booking.id,
          },
        });
      }

      return tx.booking.update({
        where: { id },
        data: { status: BookingStatus.CANCELLED },
        include: this.defaultBookingInclude,
      });
    });
  }

  private async ensureBooking(id: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
  }

  private get defaultBookingInclude() {
    return {
      flight: {
        include: {
          departureAirport: { include: { city: { include: { country: true } } } },
          arrivalAirport: { include: { city: { include: { country: true } } } },
        },
      },
      tickets: {
        include: {
          seat: true,
        },
      },
    };
  }

  private generateReferenceCode() {
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const timestamp = Date.now().toString(36).substring(4).toUpperCase();
    return `MYA-${timestamp}-${random}`;
  }
}

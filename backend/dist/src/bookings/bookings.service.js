"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const booking_status_enum_1 = require("../common/enums/booking-status.enum");
const loyalty_transaction_type_enum_1 = require("../common/enums/loyalty-transaction-type.enum");
const ticket_status_enum_1 = require("../common/enums/ticket-status.enum");
const travel_class_enum_1 = require("../common/enums/travel-class.enum");
const loyalty_service_1 = require("../loyalty/loyalty.service");
const prisma_service_1 = require("../prisma/prisma.service");
const CLASS_MULTIPLIERS = {
    [travel_class_enum_1.TravelClass.ECONOMY]: 1,
    [travel_class_enum_1.TravelClass.BUSINESS]: 1.6,
    [travel_class_enum_1.TravelClass.VIP]: 2.2,
};
const POINT_VALUE = 10000;
const POINT_EARN_DIVISOR = 100000;
let BookingsService = class BookingsService {
    constructor(prisma, loyaltyService) {
        this.prisma = prisma;
        this.loyaltyService = loyaltyService;
    }
    async create(userId, dto) {
        if (dto.passengers.length === 0) {
            throw new common_1.BadRequestException('At least one passenger required');
        }
        return this.prisma.$transaction(async (tx) => {
            const flight = await tx.flight.findUnique({
                where: { id: dto.flightId },
                include: {
                    plane: { include: { seats: true } },
                },
            });
            if (!flight || flight.isCancelled) {
                throw new common_1.NotFoundException('Flight is unavailable');
            }
            const classCounts = {
                [travel_class_enum_1.TravelClass.ECONOMY]: 0,
                [travel_class_enum_1.TravelClass.BUSINESS]: 0,
                [travel_class_enum_1.TravelClass.VIP]: 0,
            };
            for (const passenger of dto.passengers) {
                classCounts[passenger.travelClass] += 1;
            }
            if (classCounts[travel_class_enum_1.TravelClass.ECONOMY] > flight.availableEconomy) {
                throw new common_1.BadRequestException('Not enough economy seats available');
            }
            if (classCounts[travel_class_enum_1.TravelClass.BUSINESS] > flight.availableBusiness) {
                throw new common_1.BadRequestException('Not enough business seats available');
            }
            if (classCounts[travel_class_enum_1.TravelClass.VIP] > flight.availableVip) {
                throw new common_1.BadRequestException('Not enough VIP seats available');
            }
            const planeSeats = new Map(flight.plane.seats.map((seat) => [seat.id, seat]));
            let totalPrice = 0;
            const ticketsPayload = [];
            for (const passenger of dto.passengers) {
                const multiplier = CLASS_MULTIPLIERS[passenger.travelClass];
                const price = Math.round(flight.basePrice * multiplier);
                totalPrice += price;
                if (passenger.seatId) {
                    const seat = planeSeats.get(passenger.seatId);
                    if (!seat) {
                        throw new common_1.BadRequestException(`Seat ${passenger.seatId} does not belong to this flight`);
                    }
                    if (seat.travelClass !== passenger.travelClass) {
                        throw new common_1.BadRequestException('Seat class mismatch');
                    }
                    const existingTicket = await tx.ticket.findFirst({
                        where: {
                            seatId: passenger.seatId,
                            booking: { flightId: flight.id },
                            status: { in: [ticket_status_enum_1.TicketStatus.RESERVED, ticket_status_enum_1.TicketStatus.CONFIRMED, ticket_status_enum_1.TicketStatus.CHECKED_IN] },
                        },
                    });
                    if (existingTicket) {
                        throw new common_1.BadRequestException('Seat already taken');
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
                    await this.loyaltyService.redeemPoints(userId, maxRedeemablePoints, 'Booking redemption', undefined, tx);
                    redeemedPoints = maxRedeemablePoints;
                    redeemedAmount = redeemedPoints * POINT_VALUE;
                    totalPrice -= redeemedAmount;
                }
            }
            const booking = await tx.booking.create({
                data: {
                    userId,
                    flightId: flight.id,
                    status: booking_status_enum_1.BookingStatus.CONFIRMED,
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
                        status: ticket_status_enum_1.TicketStatus.CONFIRMED,
                    },
                });
            }
            await tx.flight.update({
                where: { id: flight.id },
                data: {
                    availableEconomy: { decrement: classCounts[travel_class_enum_1.TravelClass.ECONOMY] },
                    availableBusiness: { decrement: classCounts[travel_class_enum_1.TravelClass.BUSINESS] },
                    availableVip: { decrement: classCounts[travel_class_enum_1.TravelClass.VIP] },
                },
            });
            const pointsEarned = Math.max(0, Math.floor(totalPrice / POINT_EARN_DIVISOR));
            if (pointsEarned > 0) {
                await this.loyaltyService.earnPoints(userId, pointsEarned, 'Flight booking reward', booking.id, tx);
            }
            if (redeemedPoints > 0) {
                await tx.loyaltyTransaction.updateMany({
                    where: { bookingId: null, account: { userId }, type: loyalty_transaction_type_enum_1.LoyaltyTransactionType.REDEEM, description: 'Booking redemption' },
                    data: { bookingId: booking.id },
                });
            }
            return tx.booking.findUnique({
                where: { id: booking.id },
                include: this.defaultBookingInclude,
            });
        });
    }
    findMyBookings(userId) {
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
    async findOne(id) {
        const booking = await this.prisma.booking.findUnique({
            where: { id },
            include: this.defaultBookingInclude,
        });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
        return booking;
    }
    async updateStatus(id, dto) {
        await this.ensureBooking(id);
        return this.prisma.booking.update({
            where: { id },
            data: { status: dto.status },
            include: this.defaultBookingInclude,
        });
    }
    async cancel(id, userId) {
        return this.prisma.$transaction(async (tx) => {
            var _a;
            const booking = await tx.booking.findUnique({
                where: { id },
                include: {
                    flight: true,
                    tickets: true,
                },
            });
            if (!booking) {
                throw new common_1.NotFoundException('Booking not found');
            }
            if (booking.userId !== userId) {
                throw new common_1.BadRequestException('You can only cancel your own booking');
            }
            if (booking.status === booking_status_enum_1.BookingStatus.CANCELLED) {
                return booking;
            }
            const classCounts = {
                [travel_class_enum_1.TravelClass.ECONOMY]: 0,
                [travel_class_enum_1.TravelClass.BUSINESS]: 0,
                [travel_class_enum_1.TravelClass.VIP]: 0,
            };
            for (const ticket of booking.tickets) {
                classCounts[ticket.travelClass] += 1;
                await tx.ticket.update({
                    where: { id: ticket.id },
                    data: { status: ticket_status_enum_1.TicketStatus.CANCELLED },
                });
            }
            await tx.flight.update({
                where: { id: booking.flightId },
                data: {
                    availableEconomy: { increment: classCounts[travel_class_enum_1.TravelClass.ECONOMY] },
                    availableBusiness: { increment: classCounts[travel_class_enum_1.TravelClass.BUSINESS] },
                    availableVip: { increment: classCounts[travel_class_enum_1.TravelClass.VIP] },
                },
            });
            const account = await tx.loyaltyAccount.findUnique({ where: { userId } });
            const deduction = Math.min((_a = account === null || account === void 0 ? void 0 : account.points) !== null && _a !== void 0 ? _a : 0, Math.max(0, Math.floor(booking.totalPrice / POINT_EARN_DIVISOR)));
            if (account && deduction > 0) {
                const updatedPoints = account.points - deduction;
                await tx.loyaltyAccount.update({
                    where: { id: account.id },
                    data: { points: updatedPoints, tier: this.loyaltyService.calculateTier(updatedPoints) },
                });
                await tx.loyaltyTransaction.create({
                    data: {
                        accountId: account.id,
                        type: loyalty_transaction_type_enum_1.LoyaltyTransactionType.ADJUST,
                        points: -deduction,
                        description: 'Booking cancelled',
                        bookingId: booking.id,
                    },
                });
            }
            return tx.booking.update({
                where: { id },
                data: { status: booking_status_enum_1.BookingStatus.CANCELLED },
                include: this.defaultBookingInclude,
            });
        });
    }
    async ensureBooking(id) {
        const booking = await this.prisma.booking.findUnique({ where: { id } });
        if (!booking) {
            throw new common_1.NotFoundException('Booking not found');
        }
    }
    get defaultBookingInclude() {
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
    generateReferenceCode() {
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        const timestamp = Date.now().toString(36).substring(4).toUpperCase();
        return `MYA-${timestamp}-${random}`;
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService, loyalty_service_1.LoyaltyService])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map
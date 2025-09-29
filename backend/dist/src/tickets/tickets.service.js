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
exports.TicketsService = void 0;
const common_1 = require("@nestjs/common");
const ticket_status_enum_1 = require("../common/enums/ticket-status.enum");
const prisma_service_1 = require("../prisma/prisma.service");
let TicketsService = class TicketsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    findByBooking(bookingId) {
        return this.prisma.ticket.findMany({
            where: { bookingId },
            include: { seat: true },
        });
    }
    async findOne(id) {
        const ticket = await this.prisma.ticket.findUnique({
            where: { id },
            include: { seat: true, booking: true },
        });
        if (!ticket) {
            throw new common_1.NotFoundException('Ticket not found');
        }
        return ticket;
    }
    async changeSeat(ticketId, dto) {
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
                throw new common_1.NotFoundException('Ticket not found');
            }
            const flight = ticket.booking.flight;
            const seat = await tx.seat.findUnique({ where: { id: dto.seatId } });
            if (!seat || seat.planeId !== flight.planeId) {
                throw new common_1.BadRequestException('Seat is not available on this flight');
            }
            if (seat.travelClass !== dto.travelClass) {
                throw new common_1.BadRequestException('Seat class mismatch');
            }
            if (seat.travelClass !== ticket.travelClass) {
                throw new common_1.BadRequestException('Cannot change seat to a different class');
            }
            const occupied = await tx.ticket.findFirst({
                where: {
                    id: { not: ticketId },
                    seatId: dto.seatId,
                    booking: { flightId: flight.id },
                    status: { in: [ticket_status_enum_1.TicketStatus.RESERVED, ticket_status_enum_1.TicketStatus.CONFIRMED, ticket_status_enum_1.TicketStatus.CHECKED_IN] },
                },
            });
            if (occupied) {
                throw new common_1.BadRequestException('Seat already taken');
            }
            return tx.ticket.update({
                where: { id: ticketId },
                data: { seatId: dto.seatId },
                include: { seat: true },
            });
        });
    }
    async updateStatus(id, dto) {
        await this.ensureTicket(id);
        return this.prisma.ticket.update({
            where: { id },
            data: { status: dto.status },
            include: { seat: true },
        });
    }
    async cancel(id) {
        const ticket = await this.ensureTicket(id);
        if (ticket.status === ticket_status_enum_1.TicketStatus.CANCELLED) {
            return ticket;
        }
        return this.prisma.ticket.update({
            where: { id },
            data: { status: ticket_status_enum_1.TicketStatus.CANCELLED },
            include: { seat: true },
        });
    }
    async ensureTicket(id) {
        const ticket = await this.prisma.ticket.findUnique({
            where: { id },
            include: { seat: true },
        });
        if (!ticket) {
            throw new common_1.NotFoundException('Ticket not found');
        }
        return ticket;
    }
};
exports.TicketsService = TicketsService;
exports.TicketsService = TicketsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TicketsService);
//# sourceMappingURL=tickets.service.js.map
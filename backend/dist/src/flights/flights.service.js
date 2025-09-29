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
exports.FlightsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const travel_class_enum_1 = require("../tickets/dto/travel-class.enum");
let FlightsService = class FlightsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(createFlightDto) {
        return this.prisma.flight.create({
            data: {
                flightNumber: createFlightDto.flightNumber,
                planeId: createFlightDto.planeId,
                departureAirportId: createFlightDto.departureAirportId,
                arrivalAirportId: createFlightDto.arrivalAirportId,
                departureTime: new Date(createFlightDto.departureTime),
                arrivalTime: new Date(createFlightDto.arrivalTime),
                basePrice: createFlightDto.basePrice,
                availableEconomy: createFlightDto.economySeats,
                availableBusiness: createFlightDto.businessSeats,
                availableVip: createFlightDto.vipSeats,
            },
            include: this.defaultFlightInclude,
        });
    }
    findAll() {
        return this.prisma.flight.findMany({
            include: this.defaultFlightInclude,
            orderBy: { departureTime: 'asc' },
        });
    }
    async findOne(id) {
        const flight = await this.prisma.flight.findUnique({
            where: { id },
            include: this.defaultFlightInclude,
        });
        if (!flight) {
            throw new common_1.NotFoundException('Flight not found');
        }
        return flight;
    }
    async update(id, updateFlightDto) {
        await this.ensureExists(id);
        return this.prisma.flight.update({
            where: { id },
            data: {
                ...('flightNumber' in updateFlightDto ? { flightNumber: updateFlightDto.flightNumber } : {}),
                ...('planeId' in updateFlightDto ? { planeId: updateFlightDto.planeId } : {}),
                ...('departureAirportId' in updateFlightDto
                    ? { departureAirportId: updateFlightDto.departureAirportId }
                    : {}),
                ...('arrivalAirportId' in updateFlightDto
                    ? { arrivalAirportId: updateFlightDto.arrivalAirportId }
                    : {}),
                ...('departureTime' in updateFlightDto
                    ? { departureTime: updateFlightDto.departureTime ? new Date(updateFlightDto.departureTime) : undefined }
                    : {}),
                ...('arrivalTime' in updateFlightDto
                    ? { arrivalTime: updateFlightDto.arrivalTime ? new Date(updateFlightDto.arrivalTime) : undefined }
                    : {}),
                ...('basePrice' in updateFlightDto ? { basePrice: updateFlightDto.basePrice } : {}),
                ...('economySeats' in updateFlightDto
                    ? { availableEconomy: updateFlightDto.economySeats }
                    : {}),
                ...('businessSeats' in updateFlightDto
                    ? { availableBusiness: updateFlightDto.businessSeats }
                    : {}),
                ...('vipSeats' in updateFlightDto ? { availableVip: updateFlightDto.vipSeats } : {}),
            },
            include: this.defaultFlightInclude,
        });
    }
    async cancel(id) {
        await this.ensureExists(id);
        return this.prisma.flight.update({
            where: { id },
            data: { isCancelled: true },
            include: this.defaultFlightInclude,
        });
    }
    async search(searchDto) {
        const departureStart = new Date(searchDto.departureDate);
        const departureEnd = new Date(departureStart);
        departureEnd.setDate(departureEnd.getDate() + 1);
        const classFilter = this.buildClassFilter(searchDto.travelClass);
        const outboundFlights = await this.prisma.flight.findMany({
            where: {
                isCancelled: false,
                departureAirportId: searchDto.fromAirportId,
                arrivalAirportId: searchDto.toAirportId,
                departureTime: {
                    gte: departureStart,
                    lt: departureEnd,
                },
                ...classFilter,
            },
            include: this.defaultFlightInclude,
            orderBy: { departureTime: 'asc' },
        });
        if (!searchDto.roundTrip || !searchDto.returnDate) {
            return { outbound: outboundFlights, inbound: [] };
        }
        const returnStart = new Date(searchDto.returnDate);
        const returnEnd = new Date(returnStart);
        returnEnd.setDate(returnEnd.getDate() + 1);
        const inboundFlights = await this.prisma.flight.findMany({
            where: {
                isCancelled: false,
                departureAirportId: searchDto.toAirportId,
                arrivalAirportId: searchDto.fromAirportId,
                departureTime: {
                    gte: returnStart,
                    lt: returnEnd,
                },
                ...classFilter,
            },
            include: this.defaultFlightInclude,
            orderBy: { departureTime: 'asc' },
        });
        return { outbound: outboundFlights, inbound: inboundFlights };
    }
    get defaultFlightInclude() {
        return {
            plane: true,
            departureAirport: {
                include: { city: { include: { country: true } } },
            },
            arrivalAirport: {
                include: { city: { include: { country: true } } },
            },
        };
    }
    buildClassFilter(travelClass) {
        if (!travelClass) {
            return {};
        }
        switch (travelClass) {
            case travel_class_enum_1.TravelClass.BUSINESS:
                return { availableBusiness: { gt: 0 } };
            case travel_class_enum_1.TravelClass.VIP:
                return { availableVip: { gt: 0 } };
            default:
                return { availableEconomy: { gt: 0 } };
        }
    }
    async ensureExists(id) {
        const exists = await this.prisma.flight.findUnique({ where: { id } });
        if (!exists) {
            throw new common_1.NotFoundException('Flight not found');
        }
    }
};
exports.FlightsService = FlightsService;
exports.FlightsService = FlightsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], FlightsService);
//# sourceMappingURL=flights.service.js.map
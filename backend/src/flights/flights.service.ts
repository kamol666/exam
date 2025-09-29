import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { TravelClass } from '../tickets/dto/travel-class.enum';
import { CreateFlightDto } from './dto/create-flight.dto';
import { SearchFlightsDto } from './dto/search-flights.dto';
import { UpdateFlightDto } from './dto/update-flight.dto';

@Injectable()
export class FlightsService {
  constructor(private readonly prisma: PrismaService) {}

  create(createFlightDto: CreateFlightDto) {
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

  async findOne(id: string) {
    const flight = await this.prisma.flight.findUnique({
      where: { id },
      include: this.defaultFlightInclude,
    });
    if (!flight) {
      throw new NotFoundException('Flight not found');
    }
    return flight;
  }

  async update(id: string, updateFlightDto: UpdateFlightDto) {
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

  async cancel(id: string) {
    await this.ensureExists(id);
    return this.prisma.flight.update({
      where: { id },
      data: { isCancelled: true },
      include: this.defaultFlightInclude,
    });
  }

  async search(searchDto: SearchFlightsDto) {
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

  private get defaultFlightInclude(): Prisma.FlightInclude {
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

  private buildClassFilter(travelClass?: TravelClass): Prisma.FlightWhereInput {
    if (!travelClass) {
      return {};
    }

    switch (travelClass) {
      case TravelClass.BUSINESS:
        return { availableBusiness: { gt: 0 } };
      case TravelClass.VIP:
        return { availableVip: { gt: 0 } };
      default:
        return { availableEconomy: { gt: 0 } };
    }
  }

  private async ensureExists(id: string) {
    const exists = await this.prisma.flight.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Flight not found');
    }
  }
}

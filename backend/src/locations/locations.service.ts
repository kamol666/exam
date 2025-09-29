import { Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreateAirportDto } from './dto/create-airport.dto';
import { CreateCityDto } from './dto/create-city.dto';
import { CreateCountryDto } from './dto/create-country.dto';
import { UpdateAirportDto } from './dto/update-airport.dto';
import { UpdateCityDto } from './dto/update-city.dto';
import { UpdateCountryDto } from './dto/update-country.dto';

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  createCountry(dto: CreateCountryDto) {
    return this.prisma.country.create({ data: dto });
  }

  findCountries() {
    return this.prisma.country.findMany({ orderBy: { name: 'asc' } });
  }

  async updateCountry(id: string, dto: UpdateCountryDto) {
    await this.ensureCountry(id);
    return this.prisma.country.update({ where: { id }, data: dto });
  }

  async removeCountry(id: string) {
    await this.ensureCountry(id);
    await this.prisma.country.delete({ where: { id } });
    return { id };
  }

  createCity(dto: CreateCityDto) {
    return this.prisma.city.create({ data: dto, include: { country: true } });
  }

  findCities(countryId?: string) {
    return this.prisma.city.findMany({
      where: countryId ? { countryId } : undefined,
      orderBy: { name: 'asc' },
      include: { country: true },
    });
  }

  async updateCity(id: string, dto: UpdateCityDto) {
    await this.ensureCity(id);
    return this.prisma.city.update({ where: { id }, data: dto, include: { country: true } });
  }

  async removeCity(id: string) {
    await this.ensureCity(id);
    await this.prisma.city.delete({ where: { id } });
    return { id };
  }

  createAirport(dto: CreateAirportDto) {
    return this.prisma.airport.create({
      data: dto,
      include: { city: { include: { country: true } } },
    });
  }

  findAirports(cityId?: string) {
    return this.prisma.airport.findMany({
      where: cityId ? { cityId } : undefined,
      orderBy: { name: 'asc' },
      include: { city: { include: { country: true } } },
    });
  }

  async updateAirport(id: string, dto: UpdateAirportDto) {
    await this.ensureAirport(id);
    return this.prisma.airport.update({
      where: { id },
      data: dto,
      include: { city: { include: { country: true } } },
    });
  }

  async removeAirport(id: string) {
    await this.ensureAirport(id);
    await this.prisma.airport.delete({ where: { id } });
    return { id };
  }

  private async ensureCountry(id: string) {
    const country = await this.prisma.country.findUnique({ where: { id } });
    if (!country) {
      throw new NotFoundException('Country not found');
    }
  }

  private async ensureCity(id: string) {
    const city = await this.prisma.city.findUnique({ where: { id } });
    if (!city) {
      throw new NotFoundException('City not found');
    }
  }

  private async ensureAirport(id: string) {
    const airport = await this.prisma.airport.findUnique({ where: { id } });
    if (!airport) {
      throw new NotFoundException('Airport not found');
    }
  }
}

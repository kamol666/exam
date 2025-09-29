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
exports.LocationsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let LocationsService = class LocationsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    createCountry(dto) {
        return this.prisma.country.create({ data: dto });
    }
    findCountries() {
        return this.prisma.country.findMany({ orderBy: { name: 'asc' } });
    }
    async updateCountry(id, dto) {
        await this.ensureCountry(id);
        return this.prisma.country.update({ where: { id }, data: dto });
    }
    async removeCountry(id) {
        await this.ensureCountry(id);
        await this.prisma.country.delete({ where: { id } });
        return { id };
    }
    createCity(dto) {
        return this.prisma.city.create({ data: dto, include: { country: true } });
    }
    findCities(countryId) {
        return this.prisma.city.findMany({
            where: countryId ? { countryId } : undefined,
            orderBy: { name: 'asc' },
            include: { country: true },
        });
    }
    async updateCity(id, dto) {
        await this.ensureCity(id);
        return this.prisma.city.update({ where: { id }, data: dto, include: { country: true } });
    }
    async removeCity(id) {
        await this.ensureCity(id);
        await this.prisma.city.delete({ where: { id } });
        return { id };
    }
    createAirport(dto) {
        return this.prisma.airport.create({
            data: dto,
            include: { city: { include: { country: true } } },
        });
    }
    findAirports(cityId) {
        return this.prisma.airport.findMany({
            where: cityId ? { cityId } : undefined,
            orderBy: { name: 'asc' },
            include: { city: { include: { country: true } } },
        });
    }
    async updateAirport(id, dto) {
        await this.ensureAirport(id);
        return this.prisma.airport.update({
            where: { id },
            data: dto,
            include: { city: { include: { country: true } } },
        });
    }
    async removeAirport(id) {
        await this.ensureAirport(id);
        await this.prisma.airport.delete({ where: { id } });
        return { id };
    }
    async ensureCountry(id) {
        const country = await this.prisma.country.findUnique({ where: { id } });
        if (!country) {
            throw new common_1.NotFoundException('Country not found');
        }
    }
    async ensureCity(id) {
        const city = await this.prisma.city.findUnique({ where: { id } });
        if (!city) {
            throw new common_1.NotFoundException('City not found');
        }
    }
    async ensureAirport(id) {
        const airport = await this.prisma.airport.findUnique({ where: { id } });
        if (!airport) {
            throw new common_1.NotFoundException('Airport not found');
        }
    }
};
exports.LocationsService = LocationsService;
exports.LocationsService = LocationsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LocationsService);
//# sourceMappingURL=locations.service.js.map
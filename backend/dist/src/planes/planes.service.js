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
exports.PlanesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let PlanesService = class PlanesService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(createPlaneDto) {
        const existing = await this.prisma.plane.findUnique({ where: { code: createPlaneDto.code } });
        if (existing) {
            throw new common_1.ConflictException('Plane code already exists');
        }
        return this.prisma.plane.create({
            data: {
                name: createPlaneDto.name,
                code: createPlaneDto.code,
                companyId: createPlaneDto.companyId,
                totalSeats: createPlaneDto.totalSeats,
                economySeats: createPlaneDto.economySeats,
                businessSeats: createPlaneDto.businessSeats,
                vipSeats: createPlaneDto.vipSeats,
            },
            include: { company: true },
        });
    }
    findAll() {
        return this.prisma.plane.findMany({ include: { company: true } });
    }
    async findOne(id) {
        const plane = await this.prisma.plane.findUnique({
            where: { id },
            include: { company: true },
        });
        if (!plane) {
            throw new common_1.NotFoundException('Plane not found');
        }
        return plane;
    }
    async update(id, updatePlaneDto) {
        await this.ensureExists(id);
        return this.prisma.plane.update({
            where: { id },
            data: {
                ...('name' in updatePlaneDto ? { name: updatePlaneDto.name } : {}),
                ...('code' in updatePlaneDto ? { code: updatePlaneDto.code } : {}),
                ...('companyId' in updatePlaneDto ? { companyId: updatePlaneDto.companyId } : {}),
                ...('totalSeats' in updatePlaneDto ? { totalSeats: updatePlaneDto.totalSeats } : {}),
                ...('economySeats' in updatePlaneDto ? { economySeats: updatePlaneDto.economySeats } : {}),
                ...('businessSeats' in updatePlaneDto ? { businessSeats: updatePlaneDto.businessSeats } : {}),
                ...('vipSeats' in updatePlaneDto ? { vipSeats: updatePlaneDto.vipSeats } : {}),
            },
            include: { company: true },
        });
    }
    async remove(id) {
        await this.ensureExists(id);
        await this.prisma.plane.delete({ where: { id } });
        return { id };
    }
    async ensureExists(id) {
        const plane = await this.prisma.plane.findUnique({ where: { id } });
        if (!plane) {
            throw new common_1.NotFoundException('Plane not found');
        }
    }
};
exports.PlanesService = PlanesService;
exports.PlanesService = PlanesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PlanesService);
//# sourceMappingURL=planes.service.js.map
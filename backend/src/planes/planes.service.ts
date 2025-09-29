import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';

import { PrismaService } from '../prisma/prisma.service';
import { CreatePlaneDto } from './dto/create-plane.dto';
import { UpdatePlaneDto } from './dto/update-plane.dto';

@Injectable()
export class PlanesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createPlaneDto: CreatePlaneDto) {
    const existing = await this.prisma.plane.findUnique({ where: { code: createPlaneDto.code } });
    if (existing) {
      throw new ConflictException('Plane code already exists');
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

  async findOne(id: string) {
    const plane = await this.prisma.plane.findUnique({
      where: { id },
      include: { company: true },
    });
    if (!plane) {
      throw new NotFoundException('Plane not found');
    }
    return plane;
  }

  async update(id: string, updatePlaneDto: UpdatePlaneDto) {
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

  async remove(id: string) {
    await this.ensureExists(id);
    await this.prisma.plane.delete({ where: { id } });
    return { id };
  }

  private async ensureExists(id: string) {
    const plane = await this.prisma.plane.findUnique({ where: { id } });
    if (!plane) {
      throw new NotFoundException('Plane not found');
    }
  }
}

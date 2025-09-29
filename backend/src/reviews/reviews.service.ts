import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) { }

  async create(userId: string, dto: CreateReviewDto) {
    const booking = await this.prisma.booking.findFirst({
      where: {
        userId,
        flightId: dto.flightId,
        status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
      },
    });

    if (!booking) {
      throw new BadRequestException('You must have a confirmed booking to review this flight');
    }

    const existing = await this.prisma.review.findFirst({ where: { userId, flightId: dto.flightId } });
    if (existing) {
      throw new BadRequestException('You have already reviewed this flight');
    }

    return this.prisma.review.create({
      data: {
        userId,
        flightId: dto.flightId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: this.defaultInclude,
    });
  }

  async findAll(params?: { flightId?: string; includeHidden?: boolean }) {
    const where: Prisma.ReviewWhereInput = {};
    if (params?.flightId) {
      where.flightId = params.flightId;
    }
    if (!params?.includeHidden) {
      where.isPublic = true;
    }

    return this.prisma.review.findMany({
      where,
      include: this.defaultInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(id: string, userId: string, dto: UpdateReviewDto, asAdmin = false) {
    await this.ensureOwnership(id, userId, asAdmin);
    return this.prisma.review.update({
      where: { id },
      data: {
        rating: dto.rating,
        comment: dto.comment,
        isPublic: dto.isPublic,
      },
      include: this.defaultInclude,
    });
  }

  async moderate(id: string, data: Partial<{ isPublic: boolean }>) {
    await this.ensureReview(id);
    return this.prisma.review.update({
      where: { id },
      data,
      include: this.defaultInclude,
    });
  }

  async remove(id: string, userId: string, asAdmin = false) {
    await this.ensureOwnership(id, userId, asAdmin);
    return this.prisma.review.delete({ where: { id } });
  }

  private async ensureOwnership(id: string, userId: string, asAdmin: boolean) {
    const review = await this.ensureReview(id);
    if (!asAdmin && review.userId !== userId) {
      throw new ForbiddenException('You can only manage your own review');
    }
    return review;
  }

  private async ensureReview(id: string) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: this.defaultInclude,
    });
    if (!review) {
      throw new NotFoundException('Review not found');
    }
    return review;
  }

  private get defaultInclude() {
    return {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
      flight: {
        select: {
          id: true,
          flightNumber: true,
          departureTime: true,
        },
      },
    };
  }
}

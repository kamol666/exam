import { Injectable, BadRequestException } from '@nestjs/common';
import { LoyaltyTier } from '../common/enums/loyalty-tier.enum';
import { LoyaltyTransactionType } from '../common/enums/loyalty-transaction-type.enum';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { AdjustPointsDto } from './dto/adjust-points.dto';

@Injectable()
export class LoyaltyService {
  constructor(private readonly prisma: PrismaService) { }

  async getAccount(userId: string) {
    const account = await this.prisma.loyaltyAccount.findUnique({
      where: { userId },
      include: { transactions: { orderBy: { createdAt: 'desc' }, take: 20 } },
    });

    return account ?? (await this.createAccount(userId));
  }

  async getTransactions(userId: string) {
    await this.ensureAccount(userId);
    return this.prisma.loyaltyTransaction.findMany({
      where: { account: { userId } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async earnPoints(
    userId: string,
    points: number,
    description?: string,
    bookingId?: string,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx ?? this.prisma;
    const account = await this.ensureAccount(userId, client);

    const newPoints = account.points + points;
    const tier = this.calculateTier(newPoints);

    await client.loyaltyAccount.update({
      where: { id: account.id },
      data: { points: newPoints, tier },
    });

    await client.loyaltyTransaction.create({
      data: {
        accountId: account.id,
        type: LoyaltyTransactionType.EARN,
        points,
        description,
        bookingId,
      },
    });

    return { points: newPoints, tier };
  }

  async redeemPoints(
    userId: string,
    points: number,
    description?: string,
    bookingId?: string,
    tx?: Prisma.TransactionClient,
  ) {
    const client = tx ?? this.prisma;
    const account = await this.ensureAccount(userId, client);

    if (account.points < points) {
      throw new BadRequestException('Not enough loyalty points');
    }

    const newPoints = account.points - points;
    const tier = this.calculateTier(newPoints);

    await client.loyaltyAccount.update({
      where: { id: account.id },
      data: { points: newPoints, tier },
    });

    await client.loyaltyTransaction.create({
      data: {
        accountId: account.id,
        type: LoyaltyTransactionType.REDEEM,
        points: -points,
        description,
        bookingId,
      },
    });

    return { points: newPoints, tier };
  }

  async adjustPoints(userId: string, dto: AdjustPointsDto) {
    const multiplier = dto.type === LoyaltyTransactionType.REDEEM ? -1 : 1;
    const points = dto.points * multiplier;
    const account = await this.ensureAccount(userId);
    const newPoints = Math.max(0, account.points + points);
    const tier = this.calculateTier(newPoints);

    await this.prisma.loyaltyAccount.update({
      where: { id: account.id },
      data: { points: newPoints, tier },
    });

    await this.prisma.loyaltyTransaction.create({
      data: {
        accountId: account.id,
        type: dto.type,
        points,
        description: dto.description,
      },
    });

    return { points: newPoints, tier };
  }

  async ensureAccount(userId: string, tx?: Prisma.TransactionClient) {
    const client = tx ?? this.prisma;
    const existing = await client.loyaltyAccount.findUnique({ where: { userId } });
    if (existing) {
      return existing;
    }
    return this.createAccount(userId, client);
  }

  private async createAccount(userId: string, tx?: Prisma.TransactionClient) {
    const client = tx ?? this.prisma;
    return client.loyaltyAccount.create({
      data: { userId, tier: LoyaltyTier.BASIC, points: 0 },
    });
  }

  calculateTier(points: number): LoyaltyTier {
    if (points >= 30000) return LoyaltyTier.PLATINUM;
    if (points >= 15000) return LoyaltyTier.GOLD;
    if (points >= 5000) return LoyaltyTier.SILVER;
    return LoyaltyTier.BASIC;
  }
}

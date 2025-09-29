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
exports.LoyaltyService = void 0;
const common_1 = require("@nestjs/common");
const loyalty_tier_enum_1 = require("../common/enums/loyalty-tier.enum");
const loyalty_transaction_type_enum_1 = require("../common/enums/loyalty-transaction-type.enum");
const prisma_service_1 = require("../prisma/prisma.service");
let LoyaltyService = class LoyaltyService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAccount(userId) {
        const account = await this.prisma.loyaltyAccount.findUnique({
            where: { userId },
            include: { transactions: { orderBy: { createdAt: 'desc' }, take: 20 } },
        });
        return account !== null && account !== void 0 ? account : (await this.createAccount(userId));
    }
    async getTransactions(userId) {
        await this.ensureAccount(userId);
        return this.prisma.loyaltyTransaction.findMany({
            where: { account: { userId } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async earnPoints(userId, points, description, bookingId, tx) {
        const client = tx !== null && tx !== void 0 ? tx : this.prisma;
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
                type: loyalty_transaction_type_enum_1.LoyaltyTransactionType.EARN,
                points,
                description,
                bookingId,
            },
        });
        return { points: newPoints, tier };
    }
    async redeemPoints(userId, points, description, bookingId, tx) {
        const client = tx !== null && tx !== void 0 ? tx : this.prisma;
        const account = await this.ensureAccount(userId, client);
        if (account.points < points) {
            throw new common_1.BadRequestException('Not enough loyalty points');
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
                type: loyalty_transaction_type_enum_1.LoyaltyTransactionType.REDEEM,
                points: -points,
                description,
                bookingId,
            },
        });
        return { points: newPoints, tier };
    }
    async adjustPoints(userId, dto) {
        const multiplier = dto.type === loyalty_transaction_type_enum_1.LoyaltyTransactionType.REDEEM ? -1 : 1;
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
    async ensureAccount(userId, tx) {
        const client = tx !== null && tx !== void 0 ? tx : this.prisma;
        const existing = await client.loyaltyAccount.findUnique({ where: { userId } });
        if (existing) {
            return existing;
        }
        return this.createAccount(userId, client);
    }
    async createAccount(userId, tx) {
        const client = tx !== null && tx !== void 0 ? tx : this.prisma;
        return client.loyaltyAccount.create({
            data: { userId, tier: loyalty_tier_enum_1.LoyaltyTier.BASIC, points: 0 },
        });
    }
    calculateTier(points) {
        if (points >= 30000)
            return loyalty_tier_enum_1.LoyaltyTier.PLATINUM;
        if (points >= 15000)
            return loyalty_tier_enum_1.LoyaltyTier.GOLD;
        if (points >= 5000)
            return loyalty_tier_enum_1.LoyaltyTier.SILVER;
        return loyalty_tier_enum_1.LoyaltyTier.BASIC;
    }
};
exports.LoyaltyService = LoyaltyService;
exports.LoyaltyService = LoyaltyService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LoyaltyService);
//# sourceMappingURL=loyalty.service.js.map
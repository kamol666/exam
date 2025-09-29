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
exports.ReviewsService = void 0;
const common_1 = require("@nestjs/common");
const booking_status_enum_1 = require("../common/enums/booking-status.enum");
const prisma_service_1 = require("../prisma/prisma.service");
let ReviewsService = class ReviewsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, dto) {
        const booking = await this.prisma.booking.findFirst({
            where: {
                userId,
                flightId: dto.flightId,
                status: { in: [booking_status_enum_1.BookingStatus.CONFIRMED, booking_status_enum_1.BookingStatus.COMPLETED] },
            },
        });
        if (!booking) {
            throw new common_1.BadRequestException('You must have a confirmed booking to review this flight');
        }
        const existing = await this.prisma.review.findFirst({ where: { userId, flightId: dto.flightId } });
        if (existing) {
            throw new common_1.BadRequestException('You have already reviewed this flight');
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
    async findAll(params) {
        const where = {};
        if (params === null || params === void 0 ? void 0 : params.flightId) {
            where.flightId = params.flightId;
        }
        if (!(params === null || params === void 0 ? void 0 : params.includeHidden)) {
            where.isPublic = true;
        }
        return this.prisma.review.findMany({
            where,
            include: this.defaultInclude,
            orderBy: { createdAt: 'desc' },
        });
    }
    async update(id, userId, dto, asAdmin = false) {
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
    async moderate(id, data) {
        await this.ensureReview(id);
        return this.prisma.review.update({
            where: { id },
            data,
            include: this.defaultInclude,
        });
    }
    async remove(id, userId, asAdmin = false) {
        await this.ensureOwnership(id, userId, asAdmin);
        return this.prisma.review.delete({ where: { id } });
    }
    async ensureOwnership(id, userId, asAdmin) {
        const review = await this.ensureReview(id);
        if (!asAdmin && review.userId !== userId) {
            throw new common_1.ForbiddenException('You can only manage your own review');
        }
        return review;
    }
    async ensureReview(id) {
        const review = await this.prisma.review.findUnique({
            where: { id },
            include: this.defaultInclude,
        });
        if (!review) {
            throw new common_1.NotFoundException('Review not found');
        }
        return review;
    }
    get defaultInclude() {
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
};
exports.ReviewsService = ReviewsService;
exports.ReviewsService = ReviewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReviewsService);
//# sourceMappingURL=reviews.service.js.map
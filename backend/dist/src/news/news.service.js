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
exports.NewsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let NewsService = class NewsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    create(authorId, dto) {
        return this.prisma.news.create({
            data: {
                title: dto.title,
                slug: dto.slug,
                excerpt: dto.excerpt,
                content: dto.content,
                authorId,
                isPublished: !!dto.isPublished,
                publishedAt: dto.isPublished ? new Date() : null,
            },
            include: this.defaultInclude,
        });
    }
    findPublished() {
        return this.prisma.news.findMany({
            where: { isPublished: true },
            include: this.defaultInclude,
            orderBy: { publishedAt: 'desc' },
        });
    }
    findAll() {
        return this.prisma.news.findMany({
            include: this.defaultInclude,
            orderBy: { createdAt: 'desc' },
        });
    }
    async findOneBySlug(slug) {
        const news = await this.prisma.news.findUnique({
            where: { slug },
            include: this.defaultInclude,
        });
        if (!news || (!news.isPublished && !process.env.ALLOW_DRAFTS)) {
            throw new common_1.NotFoundException('News not found');
        }
        return news;
    }
    async update(id, dto) {
        await this.ensure(id);
        const data = {};
        if (dto.title !== undefined)
            data.title = dto.title;
        if (dto.slug !== undefined)
            data.slug = dto.slug;
        if (dto.excerpt !== undefined)
            data.excerpt = dto.excerpt;
        if (dto.content !== undefined)
            data.content = dto.content;
        if (dto.isPublished !== undefined) {
            data.isPublished = dto.isPublished;
            data.publishedAt = dto.isPublished ? new Date() : null;
        }
        return this.prisma.news.update({
            where: { id },
            data,
            include: this.defaultInclude,
        });
    }
    async remove(id) {
        await this.ensure(id);
        return this.prisma.news.delete({ where: { id } });
    }
    async ensure(id) {
        const news = await this.prisma.news.findUnique({ where: { id } });
        if (!news) {
            throw new common_1.NotFoundException('News not found');
        }
        return news;
    }
    get defaultInclude() {
        return {
            author: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                },
            },
        };
    }
};
exports.NewsService = NewsService;
exports.NewsService = NewsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], NewsService);
//# sourceMappingURL=news.service.js.map
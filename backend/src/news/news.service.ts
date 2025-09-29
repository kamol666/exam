import { Injectable, NotFoundException } from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { PrismaService } from '../prisma/prisma.service';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';

@Injectable()
export class NewsService {
  constructor(private readonly prisma: PrismaService) {}

  create(authorId: string, dto: CreateNewsDto) {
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

  async findOneBySlug(slug: string) {
    const news = await this.prisma.news.findUnique({
      where: { slug },
      include: this.defaultInclude,
    });
    if (!news || (!news.isPublished && !process.env.ALLOW_DRAFTS)) {
      throw new NotFoundException('News not found');
    }
    return news;
  }

  async update(id: string, dto: UpdateNewsDto) {
    await this.ensure(id);
    const data: Prisma.NewsUpdateInput = {};

    if (dto.title !== undefined) data.title = dto.title;
    if (dto.slug !== undefined) data.slug = dto.slug;
    if (dto.excerpt !== undefined) data.excerpt = dto.excerpt;
    if (dto.content !== undefined) data.content = dto.content;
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

  async remove(id: string) {
    await this.ensure(id);
    return this.prisma.news.delete({ where: { id } });
  }

  private async ensure(id: string) {
    const news = await this.prisma.news.findUnique({ where: { id } });
    if (!news) {
      throw new NotFoundException('News not found');
    }
    return news;
  }

  private get defaultInclude() {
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
}

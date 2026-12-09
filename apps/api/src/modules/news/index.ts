import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { db } from '@sme-tv/db';
import { asyncRoute, authenticate, requireAdmin } from '../../middleware/auth.js';
import { sanitizeArticleHtml, slugify } from '../../lib/content.js';
import { articleForm } from './schemas.js';

const router = Router();

function createArticleSlug(value: string) {
  const base = slugify(value).slice(0, 150) || 'article';
  return base + '-' + randomUUID();
}

router.get(
  '/news',
  asyncRoute(async (request, response) => {
    const limit = Math.max(1, Math.min(50, Number(request.query.limit) || 12));
    const offset = Math.max(0, Number(request.query.offset) || 0);
    const query = String(request.query.q ?? '')
      .trim()
      .slice(0, 120);
    const category = String(request.query.category ?? '')
      .trim()
      .slice(0, 120);
    const summaryOnly = request.query.summaryOnly === 'true';
    const archive = String(request.query.archive ?? '');
    const validArchive = /^\d{4}-(0[1-9]|1[0-2])$/.test(archive);
    const start = validArchive ? new Date(`${archive}-01T00:00:00.000Z`) : null;
    const end = start
      ? new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1))
      : null;
    const where = {
      status: 'PUBLISHED' as const,
      publishedAt: { lte: new Date(), ...(start && end ? { gte: start, lt: end } : {}) },
      ...(query
        ? {
            OR: [
              { title: { contains: query, mode: 'insensitive' as const } },
              { summary: { contains: query, mode: 'insensitive' as const } },
              { category: { name: { contains: query, mode: 'insensitive' as const } } },
            ],
          }
        : {}),
      ...(category
        ? { category: { name: { equals: category, mode: 'insensitive' as const } } }
        : {}),
    };
    const [data, total] = await Promise.all([
      db.article.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { publishedAt: 'desc' },
        ...(summaryOnly ? { omit: { content: true } } : {}),
        include: { category: { select: { name: true } } },
      }),
      db.article.count({ where }),
    ]);
    response.json({ success: true, data, pagination: { total, limit } });
  }),
);

router.get(
  '/news/archives',
  asyncRoute(async (_request, response) => {
    const dates = await db.article.findMany({
      where: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
      select: { publishedAt: true },
    });
    const currentMonth = new Date().toISOString().slice(0, 7);
    const months = [
      ...new Set(
        dates.flatMap(({ publishedAt }) =>
          publishedAt ? [publishedAt.toISOString().slice(0, 7)] : [],
        ),
      ),
    ]
      .filter((month) => month < currentMonth)
      .sort((a, b) => b.localeCompare(a));
    response.json({ success: true, data: months });
  }),
);

router.get(
  '/news/:slug',
  asyncRoute(async (request, response) => {
    const data = await db.article.findFirst({
      where: {
        slug: String(request.params.slug),
        status: 'PUBLISHED',
        publishedAt: { lte: new Date() },
      },
      include: { category: true },
    });
    if (!data) return response.status(404).json({ success: false, message: 'Article not found' });
    data.content = sanitizeArticleHtml(data.content);
    response.json({ success: true, data });
  }),
);

router.get(
  '/admin/news',
  authenticate,
  requireAdmin,
  asyncRoute(async (_request, response) => {
    const data = await db.article.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { category: { select: { name: true } } },
    });
    response.json({ success: true, data });
  }),
);

router.post(
  '/admin/news',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    const input = articleForm.parse(request.body);
    const slug = createArticleSlug(input.slug || input.title);
    const category = input.category
      ? await db.category.upsert({
          where: { slug: slugify(input.category) },
          update: {},
          create: { name: input.category, slug: slugify(input.category) },
        })
      : undefined;
    const data = await db.article.create({
      data: {
        title: input.title,
        slug,
        summary: input.summary,
        content: sanitizeArticleHtml(input.content),
        imageUrl: input.imageUrl || null,
        status: input.status,
        isFeatured: input.isFeatured,
        isBreaking: input.isBreaking,
        publishedAt:
          input.status === 'PUBLISHED' ? new Date(input.publishedAt ?? Date.now()) : null,
        authorId: request.user!.id,
        categoryId: category?.id,
        tags: input.tags,
      },
    });
    response.status(201).json({ success: true, data });
  }),
);

router.patch(
  '/admin/news/:id',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    const input = articleForm.parse(request.body);
    const id = String(request.params.id);
    const existing = await db.article.findUnique({
      where: { id },
      select: { title: true, slug: true },
    });
    if (!existing)
      return response.status(404).json({ success: false, message: 'Article not found' });
    const requestedSlug = input.slug ? slugify(input.slug) : null;
    const slug =
      (requestedSlug && requestedSlug === existing.slug) ||
      (!requestedSlug && input.title === existing.title)
        ? existing.slug
        : createArticleSlug(input.slug || input.title);
    const category = input.category
      ? await db.category.upsert({
          where: { slug: slugify(input.category) },
          update: {},
          create: { name: input.category, slug: slugify(input.category) },
        })
      : undefined;
    const data = await db.article.update({
      where: { id },
      data: {
        title: input.title,
        slug,
        summary: input.summary,
        content: sanitizeArticleHtml(input.content),
        imageUrl: input.imageUrl || null,
        status: input.status,
        isFeatured: input.isFeatured,
        isBreaking: input.isBreaking,
        publishedAt:
          input.status === 'PUBLISHED' ? new Date(input.publishedAt ?? Date.now()) : null,
        categoryId: category?.id ?? null,
        tags: input.tags,
      },
    });
    response.json({ success: true, data });
  }),
);

router.delete(
  '/admin/news/:id',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    await db.article.delete({ where: { id: String(request.params.id) } });
    response.status(204).send();
  }),
);

export default router;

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
    const where = { status: 'PUBLISHED' as const, publishedAt: { lte: new Date() } };
    const [data, total] = await Promise.all([
      db.article.findMany({
        where,
        skip: offset,
        take: limit,
        orderBy: { publishedAt: 'desc' },
        include: { category: { select: { name: true } } },
      }),
      db.article.count({ where }),
    ]);
    response.json({ success: true, data, pagination: { total, limit } });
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

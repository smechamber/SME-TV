import { randomUUID } from 'node:crypto';
import { Router, type Request } from 'express';
import { db } from '@sme-tv/db';
import { asyncRoute, authenticate, requireAdmin } from '../../middleware/auth.js';
import { sanitizeArticleHtml, slugify } from '../../lib/content.js';
import { videoForm } from './schemas.js';

const router = Router();

router.get(
  '/videos',
  asyncRoute(async (request: Request, response) => {
    const parsedLimit = Number(request.query.limit);
    const parsedOffset = Number(request.query.offset);
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 100) : 30;
    const offset = Number.isFinite(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0;
    const query = String(request.query.q ?? '')
      .trim()
      .slice(0, 120);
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
              { description: { contains: query, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      db.video.findMany({ where, orderBy: { publishedAt: 'desc' }, take: limit, skip: offset }),
      db.video.count({ where }),
    ]);
    response.json({ success: true, data, pagination: { total, limit, offset } });
  }),
);

router.get(
  '/videos/archives',
  asyncRoute(async (_request, response) => {
    const dates = await db.video.findMany({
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
  '/videos/:slug',
  asyncRoute(async (request, response) => {
    const data = await db.video.findFirst({
      where: {
        OR: [{ slug: String(request.params.slug) }, { id: String(request.params.slug) }],
        status: 'PUBLISHED',
        publishedAt: { lte: new Date() },
      },
      include: { category: true },
    });
    if (!data) return response.status(404).json({ success: false, message: 'Video not found' });
    data.description = data.description ? sanitizeArticleHtml(data.description) : data.description;
    response.json({ success: true, data });
  }),
);

router.get(
  '/admin/videos',
  authenticate,
  requireAdmin,
  asyncRoute(async (_request, response) => {
    const data = await db.video.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
    response.json({ success: true, data });
  }),
);

router.post(
  '/admin/videos',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    const input = videoForm.parse(request.body);
    const youtubeId =
      input.videoType === 'YOUTUBE'
        ? (input.youtubeId ??
          input.videoUrl?.match(
            /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/,
          )?.[1])
        : undefined;
    if (input.videoType === 'YOUTUBE' && !youtubeId)
      return response
        .status(400)
        .json({ success: false, message: 'Provide a valid YouTube URL or video ID' });
    const data = await db.video.create({
      data: {
        title: input.title,
        slug: (slugify(input.title).slice(0, 150) || 'video') + '-' + randomUUID(),
        description: input.description ? sanitizeArticleHtml(input.description) : input.description,
        videoType: input.videoType,
        videoUrl: input.videoType === 'UPLOAD' ? input.videoUrl : null,
        youtubeId,
        thumbnail: input.thumbnail,
        status: input.status,
        isFeatured: input.isFeatured,
        publishedAt:
          input.status === 'PUBLISHED' ? new Date(input.publishedAt ?? Date.now()) : null,
        authorId: request.user!.id,
      },
    });
    response.status(201).json({ success: true, data });
  }),
);

router.patch(
  '/admin/videos/:id',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    const input = videoForm.parse(request.body);
    const youtubeId =
      input.videoType === 'YOUTUBE'
        ? (input.youtubeId ??
          input.videoUrl?.match(
            /(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/,
          )?.[1])
        : undefined;
    if (input.videoType === 'YOUTUBE' && !youtubeId)
      return response
        .status(400)
        .json({ success: false, message: 'Provide a valid YouTube URL or video ID' });
    const data = await db.video.update({
      where: { id: String(request.params.id) },
      data: {
        title: input.title,
        description: input.description ? sanitizeArticleHtml(input.description) : input.description,
        videoType: input.videoType,
        videoUrl: input.videoType === 'UPLOAD' ? input.videoUrl : null,
        youtubeId,
        thumbnail: input.thumbnail,
        status: input.status,
        isFeatured: input.isFeatured,
        publishedAt:
          input.status === 'PUBLISHED' ? new Date(input.publishedAt ?? Date.now()) : null,
      },
    });
    response.json({ success: true, data });
  }),
);

router.delete(
  '/admin/videos/:id',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    await db.video.delete({ where: { id: String(request.params.id) } });
    response.status(204).send();
  }),
);

export default router;

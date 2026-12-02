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
    const where = { status: 'PUBLISHED' as const, publishedAt: { lte: new Date() } };
    const [data, total] = await Promise.all([
      db.video.findMany({ where, orderBy: { publishedAt: 'desc' }, take: limit, skip: offset }),
      db.video.count({ where }),
    ]);
    response.json({ success: true, data, pagination: { total, limit, offset } });
  }),
);

router.get(
  '/videos/:slug',
  asyncRoute(async (request, response) => {
    const data = await db.video.findFirst({
      where: {
        OR: [
          { slug: String(request.params.slug) },
          { id: String(request.params.slug) },
        ],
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
      return response.status(400).json({ success: false, message: 'Provide a valid YouTube URL or video ID' });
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

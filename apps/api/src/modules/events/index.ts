import { randomBytes } from 'node:crypto';
import { Router, type Request } from 'express';
import { db } from '@sme-tv/db';
import { asyncRoute, authRateLimit, authenticate, requireAdmin } from '../../middleware/auth.js';
import { slugify } from '../../lib/content.js';
import { eventForm, registrationForm } from './schemas.js';

const router = Router();

router.get(
  '/events',
  asyncRoute(async (request: Request, response) => {
    const includePast = request.query.includePast === 'true';
    const filter =
      request.query.filter === 'past'
        ? 'past'
        : request.query.filter === 'upcoming'
          ? 'upcoming'
          : null;
    const parsedLimit = Number(request.query.limit);
    const parsedOffset = Number(request.query.offset);
    const paginated =
      filter !== null || request.query.limit !== undefined || request.query.offset !== undefined;
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 50) : 12;
    const offset = Number.isFinite(parsedOffset) && parsedOffset >= 0 ? parsedOffset : 0;
    const where = {
      status: 'PUBLISHED' as const,
      clickUrl: { not: null },
      ...(filter === 'past'
        ? { startsAt: { lt: new Date() } }
        : filter === 'upcoming' || !includePast
          ? { startsAt: { gte: new Date() } }
          : {}),
    };
    const [data, total] = await Promise.all([
      db.event.findMany({
        where,
        orderBy: { startsAt: filter === 'past' || (!filter && includePast) ? 'desc' : 'asc' },
        ...(paginated ? { take: limit, skip: offset } : !includePast ? { take: 30 } : {}),
      }),
      db.event.count({ where }),
    ]);
    response.json({ success: true, data, pagination: { total, limit, offset } });
  }),
);

router.get(
  '/admin/events',
  authenticate,
  requireAdmin,
  asyncRoute(async (_request, response) => {
    const data = await db.event.findMany({ orderBy: { startsAt: 'asc' }, take: 200 });
    response.json({ success: true, data });
  }),
);

router.post(
  '/admin/events',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    const input = eventForm.parse(request.body);
    const data = await db.event.create({
      data: {
        ...input,
        eventType: input.eventType || null,
        slug: `${slugify(input.title)}-${randomBytes(3).toString('hex')}`,
        imageUrl: input.imageUrl || null,
        clickUrl: input.clickUrl || null,
        startsAt: new Date(input.startsAt),
        endsAt: input.endsAt ? new Date(input.endsAt) : null,
        registrationClose: input.registrationClose ? new Date(input.registrationClose) : null,
      },
    });
    response.status(201).json({ success: true, data });
  }),
);

router.patch(
  '/admin/events/:id',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    const input = eventForm.parse(request.body);
    const data = await db.event.update({
      where: { id: String(request.params.id) },
      data: {
        title: input.title,
        eventType: input.eventType || null,
        description: input.description,
        imageUrl: input.imageUrl || null,
        clickUrl: input.clickUrl || null,
        startsAt: new Date(input.startsAt),
        endsAt: input.endsAt ? new Date(input.endsAt) : null,
        location: input.location || null,
        status: input.status,
        registrationClose: input.registrationClose ? new Date(input.registrationClose) : null,
        capacity: input.capacity ?? null,
      },
    });
    response.json({ success: true, data });
  }),
);

router.delete(
  '/admin/events/:id',
  authenticate,
  requireAdmin,
  asyncRoute(async (request, response) => {
    await db.event.delete({ where: { id: String(request.params.id) } });
    response.status(204).send();
  }),
);

router.post(
  '/events/:id/register',
  authRateLimit,
  asyncRoute(async (request, response) => {
    const input = registrationForm.parse(request.body);
    const event = await db.event.findFirst({
      where: { id: String(request.params.id), status: 'PUBLISHED', startsAt: { gte: new Date() } },
    });
    if (!event || (event.registrationClose && event.registrationClose < new Date()))
      return response
        .status(404)
        .json({ success: false, message: 'Registration is closed for this event' });
    const count = await db.eventRegistration.count({ where: { eventId: event.id } });
    if (event.capacity && count >= event.capacity)
      return response
        .status(409)
        .json({ success: false, message: 'This event has reached capacity' });
    const data = await db.eventRegistration.create({ data: { ...input, eventId: event.id } });
    response
      .status(201)
      .json({ success: true, data: { id: data.id, message: 'Registration received' } });
  }),
);

export default router;

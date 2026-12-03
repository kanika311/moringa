import { z } from 'zod';
import { apiHandler, apiSuccess, AppError } from '@/lib/api';
import { logAdminAction } from '@/lib/audit';
import { PERMISSIONS } from '@/lib/rbac';
import { sanitizeRichHtml, slugify } from '@/lib/utils';
import {
  bannerSchema,
  blogSchema,
  faqSchema,
  pageSchema,
  testimonialSchema,
} from '@/lib/validations/cms.schema';
import { Banner } from '@/models/Banner';
import { Blog } from '@/models/Blog';
import { FAQ } from '@/models/FAQ';
import { Page } from '@/models/Page';
import { Testimonial } from '@/models/Testimonial';

export const GET = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.CMS_MANAGE },
  async ({ req }) => {
    const entity = req.nextUrl.searchParams.get('entity') || 'all';
    if (entity === 'banners') {
      return apiSuccess({ items: await Banner.find().sort({ order: 1 }).lean() });
    }
    if (entity === 'pages') {
      return apiSuccess({ items: await Page.find().sort({ createdAt: -1 }).lean() });
    }
    if (entity === 'blogs') {
      return apiSuccess({ items: await Blog.find().sort({ createdAt: -1 }).lean() });
    }
    if (entity === 'faqs') {
      return apiSuccess({ items: await FAQ.find().sort({ order: 1 }).lean() });
    }
    if (entity === 'testimonials') {
      return apiSuccess({ items: await Testimonial.find().sort({ order: 1 }).lean() });
    }

    const [banners, pages, blogs, faqs, testimonials] = await Promise.all([
      Banner.find().sort({ order: 1 }).lean(),
      Page.find().sort({ createdAt: -1 }).lean(),
      Blog.find().sort({ createdAt: -1 }).lean(),
      FAQ.find().sort({ order: 1 }).lean(),
      Testimonial.find().sort({ order: 1 }).lean(),
    ]);
    return apiSuccess({ banners, pages, blogs, faqs, testimonials });
  }
);

const cmsMutationSchema = z.object({
  entity: z.enum(['banner', 'page', 'blog', 'faq', 'testimonial']),
  id: z.string().optional(),
  data: z.record(z.unknown()),
});

export const POST = apiHandler(
  {
    auth: 'admin',
    permission: PERMISSIONS.CMS_MANAGE,
    schema: cmsMutationSchema,
  },
  async ({ admin, body }) => {
    let created: unknown;
    if (body.entity === 'banner') {
      const parsed = bannerSchema.parse(body.data);
      created = body.id
        ? await Banner.findByIdAndUpdate(body.id, { $set: parsed }, { new: true })
        : await Banner.create(parsed);
    } else if (body.entity === 'page') {
      const parsed = pageSchema.parse(body.data);
      const payload = {
        ...parsed,
        slug: slugify(parsed.slug || parsed.title),
        content: sanitizeRichHtml(parsed.content),
      };
      created = body.id
        ? await Page.findByIdAndUpdate(body.id, { $set: payload }, { new: true })
        : await Page.create(payload);
    } else if (body.entity === 'blog') {
      const parsed = blogSchema.parse(body.data);
      const payload = {
        ...parsed,
        slug: slugify(parsed.slug || parsed.title),
        content: sanitizeRichHtml(parsed.content),
      };
      created = body.id
        ? await Blog.findByIdAndUpdate(body.id, { $set: payload }, { new: true })
        : await Blog.create(payload);
    } else if (body.entity === 'faq') {
      const parsed = faqSchema.parse(body.data);
      created = body.id
        ? await FAQ.findByIdAndUpdate(body.id, { $set: parsed }, { new: true })
        : await FAQ.create(parsed);
    } else {
      const parsed = testimonialSchema.parse(body.data);
      created = body.id
        ? await Testimonial.findByIdAndUpdate(body.id, { $set: parsed }, { new: true })
        : await Testimonial.create(parsed);
    }

    await logAdminAction({
      admin: admin!,
      action: body.id ? `cms.${body.entity}.update` : `cms.${body.entity}.create`,
      entityType: body.entity,
      entityId: body.id,
    });

    return apiSuccess({ item: created }, 'CMS item saved', body.id ? 200 : 201);
  }
);

export const DELETE = apiHandler(
  { auth: 'admin', permission: PERMISSIONS.CMS_MANAGE },
  async ({ admin, req }) => {
    const entity = req.nextUrl.searchParams.get('entity');
    const id = req.nextUrl.searchParams.get('id');
    if (!entity || !id) throw new AppError('entity and id are required', 400);

    if (entity === 'banner') await Banner.findByIdAndDelete(id);
    else if (entity === 'page') await Page.findByIdAndDelete(id);
    else if (entity === 'blog') await Blog.findByIdAndDelete(id);
    else if (entity === 'faq') await FAQ.findByIdAndDelete(id);
    else if (entity === 'testimonial') await Testimonial.findByIdAndDelete(id);
    else throw new AppError('Invalid entity', 400);

    await logAdminAction({
      admin: admin!,
      action: `cms.${entity}.delete`,
      entityType: entity,
      entityId: id,
    });

    return apiSuccess(null, 'CMS item deleted');
  }
);

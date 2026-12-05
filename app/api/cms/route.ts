import { apiHandler, apiSuccess } from '@/lib/api';
import { Banner } from '@/models/Banner';
import { Blog } from '@/models/Blog';
import { FAQ } from '@/models/FAQ';
import { Page } from '@/models/Page';
import { Setting } from '@/models/Setting';
import { Testimonial } from '@/models/Testimonial';

export const GET = apiHandler({ auth: 'none' }, async ({ req }) => {
  const type = req.nextUrl.searchParams.get('type');
  const slug = req.nextUrl.searchParams.get('slug');

  if (type === 'page' && slug) {
    const page = await Page.findOne({ slug, isPublished: true }).lean();
    return apiSuccess({ page });
  }
  if (type === 'blog') {
    if (slug) {
      const post = await Blog.findOne({ slug, isPublished: true }).lean();
      return apiSuccess({ post });
    }
    const posts = await Blog.find({ isPublished: true })
      .sort({ publishedAt: -1 })
      .limit(20)
      .lean();
    return apiSuccess({ posts });
  }
  if (type === 'faq') {
    const faqs = await FAQ.find({ isActive: true }).sort({ order: 1 }).lean();
    return apiSuccess({ faqs });
  }

  const [settings, banners, testimonials, faqs, blogs] = await Promise.all([
    Setting.findOne({ key: 'global' }).lean(),
    Banner.find({ isActive: true }).sort({ order: 1 }).lean(),
    Testimonial.find({ isActive: true }).sort({ order: 1 }).limit(10).lean(),
    FAQ.find({ isActive: true }).sort({ order: 1 }).limit(10).lean(),
    Blog.find({ isPublished: true }).sort({ publishedAt: -1 }).limit(3).lean(),
  ]);

  const response = apiSuccess({ settings, banners, testimonials, faqs, blogs });
  response.headers.set('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  return response;
});

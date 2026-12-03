import { apiHandler, apiSuccess } from '@/lib/api';
import { createNotification } from '@/lib/audit';
import { sendEmail } from '@/lib/mailer';
import { contactSchema } from '@/lib/validations/cms.schema';
import { Setting } from '@/models/Setting';

export const POST = apiHandler(
  {
    auth: 'none',
    schema: contactSchema,
    rateLimit: { limit: 10, windowMs: 60_000 },
  },
  async ({ body }) => {
    const settings = await Setting.findOne({ key: 'global' }).lean();
    const supportEmail = settings?.contactEmail || 'support@moringapure.com';

    await sendEmail({
      to: supportEmail,
      subject: `[Contact Form] ${body.subject}`,
      html: `<p><strong>From:</strong> ${body.name} (${body.email})</p><p><strong>Phone:</strong> ${body.phone || 'N/A'}</p><p>${body.message}</p>`,
    }).catch(() => {});

    await createNotification({
      recipientType: 'admin',
      type: 'system',
      title: 'New Contact Message',
      message: `${body.name}: ${body.subject}`,
      link: '/admin/notifications',
    });

    return apiSuccess(null, 'Thank you! Your message has been received.', 201);
  }
);

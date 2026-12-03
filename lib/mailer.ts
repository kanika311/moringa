import nodemailer from 'nodemailer';

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user, pass },
  });
}

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  const transporter = createTransporter();
  if (!transporter) {
    if (process.env.NODE_ENV !== 'test') {
      console.info(`[Mailer Dev] To: ${options.to} | Subject: ${options.subject}`);
    }
    return false;
  }

  await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Moringa Pure <noreply@moringapure.com>',
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });
  return true;
}

export function buildVerificationEmailHtml(name: string, verifyUrl: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #FCFBF7; border: 1px solid #C5E1A5; border-radius: 12px;">
      <h2 style="color: #2E7D32; margin-top: 0;">Welcome to Moringa Pure, ${name}!</h2>
      <p style="color: #333; line-height: 1.6;">Please verify your email address to activate your wellness store & partner account.</p>
      <a href="${verifyUrl}" style="display: inline-block; padding: 12px 24px; background: #2E7D32; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">Verify Email</a>
      <p style="color: #666; font-size: 12px; margin-top: 24px;">If the button does not work, copy and paste this link: ${verifyUrl}</p>
    </div>
  `;
}

export function buildOrderStatusEmailHtml(
  name: string,
  orderNumber: string,
  status: string,
  totalAmount: number,
  trackingInfo?: string
): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #FCFBF7; border: 1px solid #C5E1A5; border-radius: 12px;">
      <h2 style="color: #2E7D32; margin-top: 0;">Order Update: ${orderNumber}</h2>
      <p style="color: #333;">Hi ${name},</p>
      <p style="color: #333; line-height: 1.6;">Your order <strong>${orderNumber}</strong> is now <strong style="text-transform: uppercase; color: #2E7D32;">${status}</strong>.</p>
      <p style="color: #333;">Order Total: <strong>₹${totalAmount.toFixed(2)}</strong></p>
      ${trackingInfo ? `<p style="color: #333;">Tracking: ${trackingInfo}</p>` : ''}
      <p style="color: #666; font-size: 12px; margin-top: 24px;">Thank you for choosing Moringa Pure Organic Superfoods.</p>
    </div>
  `;
}

export function buildResetPasswordEmailHtml(name: string, resetUrl: string): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #FCFBF7; border: 1px solid #C5E1A5; border-radius: 12px;">
      <h2 style="color: #2E7D32; margin-top: 0;">Reset Your Password</h2>
      <p style="color: #333;">Hi ${name}, click below to reset your password. This link expires in 1 hour.</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background: #2E7D32; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: bold;">Reset Password</a>
    </div>
  `;
}

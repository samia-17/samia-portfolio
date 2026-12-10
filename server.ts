import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const RECIPIENT_EMAIL = 'samiaalwarwari@gmail.com';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface TestimonialPayload {
  clientName?: unknown;
  email?: unknown;
  serviceOrProject?: unknown;
  rating?: unknown;
  message?: unknown;
}

function sanitizeHeaderLine(value: string): string {
  return value.replace(/[\r\n\t\0]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function validateTestimonialInput(body: TestimonialPayload) {
  const rawName = typeof body.clientName === 'string' ? sanitizeHeaderLine(body.clientName) : '';
  const rawEmail = typeof body.email === 'string' ? sanitizeHeaderLine(body.email) : '';
  const rawSubjectTarget =
    typeof body.serviceOrProject === 'string' ? sanitizeHeaderLine(body.serviceOrProject) : '';
  const rawMessage = typeof body.message === 'string' ? body.message.replace(/\0/g, '').trim() : '';
  const rawRating = Number(body.rating);

  const fieldErrors: Record<string, string> = {};

  if (rawName.length < 2 || rawName.length > 100) {
    fieldErrors.clientName = 'Client Name must be between 2 and 100 characters.';
  }
  if (rawEmail.length > 0 && (rawEmail.length > 160 || !EMAIL_REGEX.test(rawEmail))) {
    fieldErrors.email = 'Please provide a valid email address (max 160 characters).';
  }
  if (rawSubjectTarget.length < 2 || rawSubjectTarget.length > 160) {
    fieldErrors.serviceOrProject = 'Service or Project must be between 2 and 160 characters.';
  }
  if (!Number.isInteger(rawRating) || rawRating < 1 || rawRating > 5) {
    fieldErrors.rating = 'Rating must be an integer from 1 to 5 stars.';
  }
  if (rawMessage.length < 10 || rawMessage.length > 2000) {
    fieldErrors.message = 'Testimonial Message must be between 10 and 2000 characters.';
  }

  return {
    isValid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
    cleaned: {
      clientName: rawName,
      email: rawEmail,
      serviceOrProject: rawSubjectTarget,
      rating: rawRating,
      message: rawMessage,
    },
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProduction = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/testimonials/status', (_req: Request, res: Response) => {
    const configured = Boolean(process.env.RESEND_API_KEY?.trim());
    res.json({
      ok: true,
      configured,
      provider: 'Resend',
      recipient: RECIPIENT_EMAIL,
    });
  });

  app.post('/api/testimonials', async (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as TestimonialPayload;
    const validation = validateTestimonialInput(body);

    if (!validation.isValid) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please check the highlighted fields and try again.',
        fieldErrors: validation.fieldErrors,
      });
      return;
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (!resendApiKey) {
      res.status(503).json({
        ok: false,
        code: 'EMAIL_SERVICE_NOT_CONFIGURED',
        error:
          'Direct email delivery is pending server configuration (RESEND_API_KEY environment variable is not configured on the server).',
      });
      return;
    }

    const { clientName, email, serviceOrProject, rating, message } = validation.cleaned;
    const fromEmail =
      process.env.TESTIMONIAL_FROM_EMAIL?.trim() || 'Portfolio Testimonials <onboarding@resend.dev>';
    const starsText = `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)} (${rating}/5)`;

    const plainBody = [
      'New Portfolio Testimonial Submission (Private Review)',
      '--------------------------------------------------',
      `Client Name: ${clientName}`,
      `Email Address: ${email || 'Not provided'}`,
      `Service / Project: ${serviceOrProject}`,
      `Rating: ${starsText}`,
      '',
      'Testimonial Message:',
      message,
    ].join('\n');

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #19161b;">
        <h2 style="margin: 0 0 12px; color: #925b6d;">New Portfolio Testimonial Submission</h2>
        <p style="margin: 0 0 12px; color: #52474c;">Received for private verification prior to publishing.</p>
        <table style="border-collapse: collapse; width: 100%; max-width: 560px; margin-bottom: 16px;">
          <tr><td style="padding: 6px 8px; font-weight: 600;">Client Name</td><td style="padding: 6px 8px;">${escapeHtml(clientName)}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: 600;">Email Address</td><td style="padding: 6px 8px;">${escapeHtml(email || 'Not provided')}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: 600;">Service / Project</td><td style="padding: 6px 8px;">${escapeHtml(serviceOrProject)}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: 600;">Rating</td><td style="padding: 6px 8px;">${escapeHtml(starsText)}</td></tr>
        </table>
        <div style="padding: 12px 14px; border-left: 3px solid #a96f82; background: #faf7f8; white-space: pre-wrap;">${escapeHtml(message)}</div>
      </div>
    `.trim();

    try {
      const emailResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [RECIPIENT_EMAIL],
          ...(email ? { reply_to: email } : {}),
          subject: `[Portfolio Testimonial] ${rating}/5 from ${clientName} — ${serviceOrProject}`,
          text: plainBody,
          html: htmlBody,
        }),
      });

      if (!emailResponse.ok) {
        const providerDetail = await emailResponse.text().catch(() => '');
        console.error('Resend API failure:', emailResponse.status, providerDetail.slice(0, 300));
        res.status(502).json({
          ok: false,
          code: 'EMAIL_PROVIDER_ERROR',
          error: 'The email provider rejected the delivery request. Please verify server mail credentials.',
        });
        return;
      }

      res.json({
        ok: true,
        message: 'Testimonial sent to Samia Hassan for private review.',
      });
    } catch (err) {
      console.error('Testimonial email dispatch error:', err);
      res.status(502).json({
        ok: false,
        code: 'EMAIL_NETWORK_ERROR',
        error: 'Unable to reach the email delivery service right now. Please try again later.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ ok: false, error: 'Not found' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

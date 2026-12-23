import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, type Content } from '@google/genai';
import { buildPortfolioSystemInstruction } from './server/portfolioKnowledge.ts';
import type { Language } from './src/types/portfolio.ts';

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

const GEMINI_CHAT_MODEL = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ChatHistoryTurn {
  role?: unknown;
  text?: unknown;
}

interface ChatPayload {
  message?: unknown;
  history?: unknown;
  lang?: unknown;
}

function parseChatPayload(body: ChatPayload): {
  ok: boolean;
  error?: string;
  message: string;
  history: Content[];
  lang: Language;
} {
  const lang: Language = body.lang === 'ar' ? 'ar' : 'en';
  const rawMessage = typeof body.message === 'string' ? body.message.replace(/\0/g, '').trim() : '';

  if (!rawMessage || rawMessage.length > 2000) {
    return {
      ok: false,
      error:
        lang === 'ar'
          ? 'يرجى كتابة سؤال واضح (بحد أقصى 2000 حرف).'
          : 'Please enter a message between 1 and 2000 characters.',
      message: '',
      history: [],
      lang,
    };
  }

  const history: Content[] = [];
  if (Array.isArray(body.history)) {
    const recentTurns = (body.history as ChatHistoryTurn[]).slice(-16);
    for (const turn of recentTurns) {
      if (!turn || typeof turn !== 'object') continue;
      const role = turn.role === 'model' ? 'model' : turn.role === 'user' ? 'user' : null;
      const text = typeof turn.text === 'string' ? turn.text.replace(/\0/g, '').trim() : '';
      if (!role || !text || text.length > 4000) continue;
      history.push({ role, parts: [{ text }] });
    }
  }

  return { ok: true, message: rawMessage, history, lang };
}

function classifyGeminiError(err: unknown, lang: Language): { status: number; code: string; message: string } {
  const rawMsg = err instanceof Error ? err.message : String(err ?? '');
  const lower = rawMsg.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      code: 'GEMINI_AUTH_ERROR',
      message:
        lang === 'ar'
          ? 'مفتاح Gemini API غير صالح أو يحتاج إلى مراجعة في Settings > Secrets.'
          : 'The Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      code: 'GEMINI_RATE_LIMIT',
      message:
        lang === 'ar'
          ? 'تم الوصول للحد المؤقت للطلبات. يرجى المحاولة مرة أخرى بعد قليل.'
          : 'Too many requests right now. Please wait a moment and try again.',
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 404,
      code: 'GEMINI_MODEL_NOT_FOUND',
      message:
        lang === 'ar'
          ? 'نموذج المحادثة غير متاح حاليًا.'
          : 'The selected Gemini model is currently unavailable.',
    };
  }
  return {
    status: 502,
    code: 'GEMINI_UPSTREAM_ERROR',
    message:
      lang === 'ar'
        ? 'تعذر الاتصال بالمساعد الذكي حاليًا. حاول مرة أخرى بعد لحظات.'
        : 'Unable to reach the AI assistant right now. Please try again shortly.',
  };
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;
  const isProduction = process.env.NODE_ENV === 'production';

  app.disable('x-powered-by');
  app.use('/api/chat', express.json({ limit: '64kb' }));
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as ChatPayload;
    const parsed = parseChatPayload(body);

    if (!parsed.ok) {
      res.status(400).json({ ok: false, code: 'VALIDATION_ERROR', error: parsed.error });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        code: 'GEMINI_NOT_CONFIGURED',
        error:
          parsed.lang === 'ar'
            ? 'خدمة المساعد الذكي غير مفعلة حاليًا (يرجى إضافة GEMINI_API_KEY في Settings > Secrets).'
            : 'AI assistant is not configured yet (please set GEMINI_API_KEY in Settings > Secrets).',
      });
      return;
    }

    const systemInstruction = buildPortfolioSystemInstruction(parsed.lang);

    const openStream = async () => {
      const chat = ai.chats.create({
        model: GEMINI_CHAT_MODEL,
        history: parsed.history,
        config: {
          systemInstruction,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });
      return chat.sendMessageStream({ message: parsed.message });
    };

    let stream: Awaited<ReturnType<typeof openStream>>;
    try {
      stream = await openStream();
    } catch (firstErr) {
      const classified = classifyGeminiError(firstErr, parsed.lang);
      if (classified.status >= 500) {
        try {
          await new Promise((r) => setTimeout(r, 450));
          stream = await openStream();
        } catch (retryErr) {
          const retryClassified = classifyGeminiError(retryErr, parsed.lang);
          console.error('Gemini chat init failure:', retryErr);
          res.status(retryClassified.status).json({
            ok: false,
            code: retryClassified.code,
            error: retryClassified.message,
          });
          return;
        }
      } else {
        console.error('Gemini chat error:', firstErr);
        res.status(classified.status).json({
          ok: false,
          code: classified.code,
          error: classified.message,
        });
        return;
      }
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let clientClosed = false;
    req.on('close', () => {
      clientClosed = true;
    });

    try {
      for await (const chunk of stream) {
        if (clientClosed) break;
        const text = chunk.text;
        if (text) {
          res.write(`data: ${JSON.stringify({ chunk: text })}\n\n`);
        }
      }
      if (!clientClosed) {
        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
      }
    } catch (streamErr) {
      console.error('Gemini chat stream error:', streamErr);
      const classified = classifyGeminiError(streamErr, parsed.lang);
      if (!clientClosed) {
        res.write(`data: ${JSON.stringify({ error: classified.message, code: classified.code })}\n\n`);
        res.end();
      }
    }
  });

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

  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const clean = (v: unknown, max: number) =>
      typeof v === 'string' ? sanitizeHeaderLine(v).slice(0, max) : '';
    const senderName = clean(body.name, 120);
    const senderEmail = clean(body.email, 180);
    const senderSubject = clean(body.subject, 200) || `Portfolio inquiry from ${senderName || 'Visitor'}`;
    const senderMessage =
      typeof body.message === 'string' ? body.message.replace(/\0/g, '').trim().slice(0, 4000) : '';

    const fieldErrors: Record<string, string> = {};
    if (senderName.length < 2) fieldErrors.name = 'Name must be at least 2 characters.';
    if (!EMAIL_REGEX.test(senderEmail)) fieldErrors.email = 'Valid email required.';
    if (senderMessage.length < 10) fieldErrors.message = 'Message must be at least 10 characters.';

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        ok: false,
        code: 'VALIDATION_ERROR',
        error: 'Please check the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    if (!resendApiKey) {
      res.status(503).json({
        ok: false,
        code: 'EMAIL_SERVICE_NOT_CONFIGURED',
        error: 'Direct email delivery is not configured on the server yet.',
      });
      return;
    }

    const fromEmail =
      process.env.TESTIMONIAL_FROM_EMAIL?.trim() || 'Portfolio Contact <onboarding@resend.dev>';

    const plainBody = [
      'New Portfolio Contact Message',
      '-----------------------------',
      `Name: ${senderName}`,
      `Email: ${senderEmail}`,
      `Subject: ${senderSubject}`,
      '',
      senderMessage,
    ].join('\n');

    const htmlBody = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #19161b;">
        <h2 style="margin: 0 0 12px; color: #925b6d;">New Portfolio Contact Message</h2>
        <table style="border-collapse: collapse; width: 100%; max-width: 560px; margin-bottom: 16px;">
          <tr><td style="padding: 6px 8px; font-weight: 600;">Name</td><td style="padding: 6px 8px;">${escapeHtml(senderName)}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: 600;">Email</td><td style="padding: 6px 8px;">${escapeHtml(senderEmail)}</td></tr>
          <tr><td style="padding: 6px 8px; font-weight: 600;">Subject</td><td style="padding: 6px 8px;">${escapeHtml(senderSubject)}</td></tr>
        </table>
        <div style="padding: 12px 14px; border-left: 3px solid #a96f82; background: #faf7f8; white-space: pre-wrap;">${escapeHtml(senderMessage)}</div>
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
          reply_to: senderEmail,
          subject: `[Portfolio Contact] ${senderSubject}`,
          text: plainBody,
          html: htmlBody,
        }),
      });

      if (!emailResponse.ok) {
        const providerDetail = await emailResponse.text().catch(() => '');
        console.error('Contact Resend API failure:', emailResponse.status, providerDetail.slice(0, 300));
        res.status(502).json({
          ok: false,
          code: 'EMAIL_PROVIDER_ERROR',
          error: 'The email provider rejected the delivery request.',
        });
        return;
      }

      res.json({ ok: true, message: 'Message delivered.' });
    } catch (err) {
      console.error('Contact email dispatch error:', err);
      res.status(502).json({
        ok: false,
        code: 'EMAIL_NETWORK_ERROR',
        error: 'Unable to reach the email delivery service right now.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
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

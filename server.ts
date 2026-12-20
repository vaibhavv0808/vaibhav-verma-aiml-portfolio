import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import {
  buildScrollKeeperSystemPrompt,
  isPromptInjectionAttempt,
  MAX_HISTORY_MESSAGES,
  MAX_USER_MESSAGE_LENGTH,
  sanitizeUserMessage,
} from './src/utils/scrollKeeper.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Per-IP in-memory rate limiting (18 requests per 60s window)
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 18;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = rateBuckets.get(ip) || [];
  const fresh = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (fresh.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, fresh);
    return true;
  }
  fresh.push(now);
  rateBuckets.set(ip, fresh);
  // Periodic light cleanup so map stays bounded
  if (rateBuckets.size > 500) {
    for (const [k, list] of rateBuckets.entries()) {
      const alive = list.filter((ts) => now - ts < RATE_WINDOW_MS);
      if (alive.length === 0) rateBuckets.delete(k);
      else rateBuckets.set(k, alive);
    }
  }
  return false;
}

function getConfiguredApiKey(): string | null {
  const raw = process.env.GEMINI_API_KEY?.trim();
  if (!raw || raw === 'MY_GEMINI_API_KEY' || raw.length < 16) {
    return null;
  }
  return raw;
}

interface ClientTurn {
  role: 'user' | 'assistant';
  content: string;
}

function normalizeTurns(raw: unknown): ClientTurn[] {
  if (!Array.isArray(raw)) return [];
  const out: ClientTurn[] = [];
  for (const item of raw.slice(-MAX_HISTORY_MESSAGES)) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') continue;
    const cleaned =
      role === 'user'
        ? sanitizeUserMessage(content)
        : content.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, 1200);
    if (!cleaned) continue;
    out.push({ role, content: cleaned });
  }
  return out;
}

function classifyGeminiError(err: unknown): { code: string; status: number } {
  const message = String((err as { message?: unknown })?.message || err || '').toLowerCase();
  const status = Number((err as { status?: unknown })?.status || 0);
  if (status === 429 || message.includes('resource_exhausted') || message.includes('quota')) {
    return { code: 'quota', status: 429 };
  }
  if (status === 401 || status === 403 || message.includes('api_key_invalid') || message.includes('permission_denied')) {
    return { code: 'auth', status: 503 };
  }
  if (message.includes('abort') || message.includes('timeout')) {
    return { code: 'timeout', status: 504 };
  }
  return { code: 'unavailable', status: 502 };
}

function writeSse(res: Response, payload: Record<string, unknown>) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      aiAvailable: Boolean(getConfiguredApiKey()),
    });
  });

  app.post('/api/scroll-keeper', async (req: Request, res: Response) => {
    const clientIp = String(req.ip || req.socket.remoteAddress || 'unknown');
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        code: 'rate_limited',
        message: 'Too many requests. Please try again shortly.',
      });
      return;
    }

    const turns = normalizeTurns((req.body as { messages?: unknown })?.messages);
    const latestTurn = turns[turns.length - 1];
    if (!latestTurn || latestTurn.role !== 'user' || latestTurn.content.length === 0) {
      res.status(400).json({
        code: 'invalid_input',
        message: 'Please provide a valid question.',
      });
      return;
    }

    if (latestTurn.content.length > MAX_USER_MESSAGE_LENGTH) {
      res.status(400).json({
        code: 'message_too_long',
        message: 'Message exceeds the maximum allowed length.',
      });
      return;
    }

    // Immediate safe refusal for obvious prompt-injection attempts (never wastes API quota)
    if (isPromptInjectionAttempt(latestTurn.content)) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();
      writeSse(res, {
        type: 'delta',
        text: "I can only answer questions about Vaibhav Verma's verified portfolio. Feel free to ask about his projects, technical skills, research interests, achievements, or contact options!",
      });
      writeSse(res, { type: 'done' });
      res.end();
      return;
    }

    const apiKey = getConfiguredApiKey();
    if (!apiKey) {
      res.status(503).json({
        code: 'unavailable',
        message: 'Gemini API key is not configured on the server.',
      });
      return;
    }

    // Build stateless conversation input array (store: false — zero server-side prompt retention)
    const input = turns.map((turn) =>
      turn.role === 'user'
        ? { type: 'user_input' as const, content: [{ type: 'text' as const, text: turn.content }] }
        : { type: 'model_output' as const, content: [{ type: 'text' as const, text: turn.content }] },
    );

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const systemInstruction = buildScrollKeeperSystemPrompt();
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18_000);
    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
        controller.abort();
      }
    });

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let sentAnyText = false;

    try {
      const stream = await ai.interactions.create(
        {
          model: 'gemini-helium',
          input,
          system_instruction: systemInstruction,
          generation_config: { thinking_level: 'low' },
          stream: true,
          store: false,
        },
        { signal: controller.signal },
      );

      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          sentAnyText = true;
          writeSse(res, { type: 'delta', text: event.delta.text });
        }
      }

      if (!clientClosed) {
        if (!sentAnyText) {
          writeSse(res, {
            type: 'error',
            code: 'unavailable',
            message: 'Empty response received.',
          });
        }
        writeSse(res, { type: 'done' });
        res.end();
      }
    } catch (err) {
      if (!clientClosed) {
        const classified = classifyGeminiError(err);
        writeSse(res, {
          type: 'error',
          code: classified.code,
          message: 'Unable to reach live AI service right now.',
        });
        writeSse(res, { type: 'done' });
        res.end();
      }
    } finally {
      clearTimeout(timeoutId);
    }
  });

  // Catch-all for unknown /api routes
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ code: 'not_found', message: 'Endpoint not found.' });
  });

  const distDir = path.resolve(__dirname, 'dist');
  const useStatic = isProduction && fs.existsSync(distDir);

  if (useStatic) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

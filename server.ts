import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ttsAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// In-memory LRU cache for synthesized voice lines (max 80 lines)
const ttsCache = new Map<string, string>();
let ttsCooldownUntil = 0;

const VOICE_MAP: Record<string, { voiceName: string; style: string }> = {
  bonifacio: {
    voiceName: 'Fenrir',
    style:
      'Resolute, earnest, warm baritone historical narrator speaking with quiet conviction and dramatic gravitas',
  },
  gregoria: {
    voiceName: 'Kore',
    style:
      'Composed, dignified, deeply empathetic female voice speaking with poised historical clarity',
  },
  jacinto: {
    voiceName: 'Puck',
    style:
      'Articulate, thoughtful young scholar speaking with crisp diction and intellectual passion',
  },
  archivist: {
    voiceName: 'Charon',
    style:
      'Measured, scholarly documentary historian voice speaking calmly and deliberately',
  },
  arellano: {
    voiceName: 'Charon',
    style:
      'Composed, cautious organizer voice speaking in quiet, deliberate tones',
  },
  diwa: {
    voiceName: 'Puck',
    style:
      'Earnest, steady young clerk speaking clearly and thoughtfully',
  },
  plata: {
    voiceName: 'Fenrir',
    style:
      'Grounded, practical voice speaking calmly under secrecy',
  },
  narrator: {
    voiceName: 'Zephyr',
    style:
      'Cinematic museum exhibition narrator, warm, clear, evocative pacing',
  },
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      ttsConfigured: Boolean(ttsAi),
      ttsCooldownActive: Date.now() < ttsCooldownUntil,
    });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      const { text, characterId, styleOverride } = req.body as {
        text?: string;
        characterId?: string;
        styleOverride?: string;
      };

      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'Text is required for voice synthesis.' });
        return;
      }

      if (!ttsAi) {
        res.json({
          audioBase64: null,
          fallback: true,
          quotaExceeded: false,
          message: 'Cloud voice synthesis is not configured; using local browser voices.',
        });
        return;
      }

      const trimmedText = text.trim().slice(0, 900);
      const voiceKey = characterId && VOICE_MAP[characterId] ? characterId : 'narrator';
      const voiceProfile = VOICE_MAP[voiceKey];
      const style = styleOverride?.trim() || voiceProfile.style;
      const cacheKey = `${voiceKey}:${style}:${trimmedText}`;

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
        return;
      }

      if (Date.now() < ttsCooldownUntil) {
        res.json({
          audioBase64: null,
          fallback: true,
          quotaExceeded: true,
          message:
            'Daily cloud voice quota reached. Using local browser voices; upgrade your API key in Settings > Secrets for higher limits.',
        });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: trimmedText,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: voiceProfile.voiceName,
              },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.json({
          audioBase64: null,
          fallback: true,
          message: 'No cloud audio returned; using local browser voice.',
        });
        return;
      }

      if (ttsCache.size >= 80) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        cached: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      const isQuotaError =
        message.includes('429') ||
        message.includes('RESOURCE_EXHAUSTED') ||
        message.toLowerCase().includes('quota');

      if (isQuotaError) {
        // Cool down cloud TTS requests for 30 minutes and fall back cleanly to browser TTS
        ttsCooldownUntil = Date.now() + 30 * 60 * 1000;
        res.json({
          audioBase64: null,
          fallback: true,
          quotaExceeded: true,
          message:
            'Daily free-tier cloud voice limit reached. Using local browser voice synthesis; select a billing-enabled key in Settings > Secrets for higher quota.',
        });
        return;
      }

      console.warn('TTS upstream notice:', message);
      res.json({
        audioBase64: null,
        fallback: true,
        quotaExceeded: false,
        message: 'Cloud voice temporarily unavailable; using local browser voice.',
      });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  let servedViaVite = false;

  if (!isProduction) {
    try {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
      servedViaVite = true;
    } catch {
      if (!fs.existsSync(path.join(distDir, 'index.html'))) {
        throw new Error('Vite is unavailable and dist/index.html was not found. Run npm run build first.');
      }
    }
  }

  if (!servedViaVite) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sa Likod ng Tabing server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

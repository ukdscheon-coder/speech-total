import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type { AudioPayload } from '../../../src/core/types';

/**
 * AI 제공자 어댑터.
 * - Netlify AI Gateway 가 GEMINI_API_KEY / GOOGLE_GEMINI_BASE_URL 을 자동 주입합니다.
 * - 직접 키를 쓰려면 사이트 환경변수에 GEMINI_API_KEY 를 설정하면 됩니다 (게이트웨이보다 우선).
 * - 둘 다 없으면 aiAvailable() === false → 각 함수가 '데모 응답'으로 대체합니다.
 * 모델 교체는 이 파일만 바꾸면 되도록 함수들은 generateJson() 만 사용합니다.
 */

const MODELS = [process.env.GEMINI_MODEL, 'gemini-3.8-flash', 'gemini-flash-latest'].filter(Boolean) as string[];

export function aiAvailable(): boolean {
  return Boolean(process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY);
}

export function modelName(): string {
  return MODELS[0];
}

let client: GoogleGenAI | null = null;
function ai(): GoogleGenAI {
  if (!client) client = new GoogleGenAI({});
  return client;
}

export interface GenOptions {
  system: string;
  prompt: string;
  audio?: AudioPayload;
  schema: Record<string, unknown>;
  temperature?: number;
  /** 지연 시간이 중요한 호출(대화 턴)은 'low' */
  thinking?: 'low' | 'default';
  timeoutMs?: number;
}

export async function generateJson<T>(opts: GenOptions): Promise<{ data: T; model: string }> {
  const parts: { text?: string; inlineData?: { mimeType: string; data: string } }[] = [];
  if (opts.audio) parts.push({ inlineData: { mimeType: normalizeMime(opts.audio.mimeType), data: opts.audio.base64 } });
  parts.push({ text: opts.prompt });

  let lastErr: unknown;
  for (const model of MODELS) {
    for (const useThinking of opts.thinking === 'low' ? [true, false] : [false]) {
      try {
        const res = await ai().models.generateContent({
          model,
          contents: [{ role: 'user', parts }],
          config: {
            systemInstruction: opts.system,
            responseMimeType: 'application/json',
            responseJsonSchema: opts.schema,
            temperature: opts.temperature ?? 0.4,
            abortSignal: AbortSignal.timeout(opts.timeoutMs ?? 50_000),
            ...(useThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          },
        });
        const text = res.text ?? '';
        return { data: JSON.parse(stripFence(text)) as T, model };
      } catch (e) {
        lastErr = e;
        const msg = e instanceof Error ? e.message : String(e);
        console.warn(`[ai] ${model}${useThinking ? ' (thinking=low)' : ''} 실패: ${msg.slice(0, 200)}`);
        if (/abort|timeout/i.test(msg)) break; // 시간 초과면 다음 모델로
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('AI 호출 실패');
}

function stripFence(t: string): string {
  return t.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '');
}

/** 브라우저/기기별 녹음 MIME 을 Gemini 가 받는 형태로 정리 */
export function normalizeMime(m: string): string {
  const base = (m || '').split(';')[0].trim().toLowerCase();
  if (base === 'audio/x-m4a' || base === 'audio/m4a') return 'audio/mp4';
  if (base === 'video/webm') return 'audio/webm';
  if (base === 'video/mp4') return 'audio/mp4';
  return base || 'audio/webm';
}

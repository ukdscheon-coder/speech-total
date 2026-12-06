import type { AudioPayload } from '../../../src/core/types';

/** 공통 HTTP 유틸: JSON 응답, CORS(네이티브 앱에서 호출), 입력 검증 */
export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...CORS },
  });
}

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function readJson<T>(req: Request): Promise<T> {
  if (req.method !== 'POST') throw new HttpError(405, 'POST만 지원합니다.');
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, '요청 본문이 올바른 JSON이 아닙니다.');
  }
}

/** 핸들러 래퍼: OPTIONS 처리 + 에러를 JSON으로 변환 (스택/비밀값은 노출하지 않음) */
export function handler(fn: (req: Request) => Promise<Response>) {
  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      return await fn(req);
    } catch (e) {
      if (e instanceof HttpError) return json({ error: e.message }, e.status);
      console.error('[speech-grok]', e instanceof Error ? e.message : e);
      return json({ error: 'AI 분석 중 오류가 발생했어요. 잠시 후 다시 시도해 주세요.' }, 502);
    }
  };
}

export const MAX_AUDIO_BASE64 = 5_500_000; // 6MB 요청 한도 안쪽

export function str(v: unknown, max = 20000): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

/** 함수별 IP 기준 요청 제한 (AI 비용 폭주 방지) */
export const rateLimit = (perMinute: number) => ({
  windowLimit: perMinute,
  windowSize: 60,
  aggregateBy: ['ip', 'domain'] as ('ip' | 'domain')[],
});

export function validateAudio(a: AudioPayload | undefined): AudioPayload {
  if (!a || typeof a.base64 !== 'string' || a.base64.length < 100) throw new HttpError(400, '녹음 데이터가 없습니다.');
  if (a.base64.length > MAX_AUDIO_BASE64) throw new HttpError(413, '녹음이 너무 깁니다. 5분 이내로 녹음해 주세요.');
  return { base64: a.base64.replace(/^data:[^,]+,/, ''), mimeType: str(a.mimeType, 60) || 'audio/webm' };
}


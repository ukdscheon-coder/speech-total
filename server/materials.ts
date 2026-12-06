import type { Config } from '@netlify/functions';
import { analyzeFormat } from './_lib/format-profile.js';
import { HttpError, handler, json, rateLimit, readJson, str } from './_lib/http';

/** POST /api/materials – 업로드(텍스트)된 자료의 형식과 금액 검산 결과를 돌려준다. 자료는 저장하지 않는다. */
export const MAX_MATERIAL_CHARS = 200_000;

export default handler(async (req) => {
  const body = await readJson<{ text?: unknown }>(req);
  const text = str(body.text, MAX_MATERIAL_CHARS);
  if (!text.trim()) throw new HttpError(400, '분석할 텍스트가 없습니다.');
  return json({ format: analyzeFormat(text) });
});

export const config: Config = { path: '/api/materials', method: ['POST', 'OPTIONS'], rateLimit: rateLimit(20) };

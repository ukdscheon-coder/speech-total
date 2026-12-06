import type { SessionRecord, SpeechMetrics } from './types';

/**
 * 코치의 '기억'. 최근 세션들에서 반복되는 약점을 찾아
 * 다음 세션 시작 시 목표로 제안하고, AI 코치 프롬프트에도 전달합니다.
 */
export interface Issue {
  key: string;
  label: string;
  goal: string;
}

export function metricIssues(m: SpeechMetrics): Issue[] {
  const out: Issue[] = [];
  if (m.rateBand === 'fast') out.push({ key: 'fast', label: '말이 빠름', goal: '핵심 문장 앞에서 1초 쉬고, 분당 속도를 적정 범위로 낮춰 보세요.' });
  if (m.rateBand === 'slow') out.push({ key: 'slow', label: '말이 느림', goal: '문장을 짧게 끊고 리듬감 있게 말해 보세요.' });
  if (m.fillersPerMin > 4) out.push({ key: 'filler', label: '군말이 잦음', goal: `"${m.topFillers[0]?.word ?? '음'}" 대신 입을 다물고 쉬는 연습을 해 보세요.` });
  if (m.hedgeCount >= 3) out.push({ key: 'hedge', label: '단정하지 못함', goal: '"~것 같아요" 대신 "~입니다"로 끝맺어 보세요.' });
  if (m.longSentenceRatio > 0.3) out.push({ key: 'long', label: '문장이 김', goal: '한 문장에 한 가지 생각만 담아 보세요.' });
  if (m.acoustic?.measured && m.acoustic.levelVariation < 0.04 && m.acoustic.durationSec > 15)
    out.push({ key: 'monotone', label: '단조로운 톤', goal: '핵심 단어에서 목소리를 조금 더 크게 강조해 보세요.' });
  if (m.acoustic?.measured && m.acoustic.longPauses >= 3) out.push({ key: 'pause', label: '긴 침묵', goal: '답이 막히면 "정리해서 말씀드리면"처럼 연결 문장을 써 보세요.' });
  return out;
}

/** 최근 N개 세션 중 2번 이상 나온 약점 */
export function recurringIssues(history: SessionRecord[], window = 5): Issue[] {
  const recent = [...history].sort((a, b) => b.createdAt - a.createdAt).slice(0, window);
  const counter = new Map<string, { issue: Issue; n: number }>();
  for (const s of recent) {
    for (const i of metricIssues(s.metrics)) {
      const c = counter.get(i.key) ?? { issue: i, n: 0 };
      c.n++;
      counter.set(i.key, c);
    }
  }
  return [...counter.values()].filter((c) => c.n >= 2).sort((a, b) => b.n - a.n).map((c) => c.issue);
}

export function todaysGoal(history: SessionRecord[]): string {
  const rec = recurringIssues(history);
  if (rec.length) return `최근 "${rec[0].label}" 패턴이 반복됐어요. 오늘의 목표: ${rec[0].goal}`;
  const last = [...history].sort((a, b) => b.createdAt - a.createdAt)[0];
  if (last?.report.nextGoal) return `지난 코칭의 다음 목표: ${last.report.nextGoal}`;
  return '첫 세션이에요. 부담 없이 1분만 말해 보세요. 기준선을 만들어 드릴게요.';
}

export function streakDays(history: SessionRecord[]): number {
  const days = new Set(history.map((s) => new Date(s.createdAt).toDateString()));
  let n = 0;
  const d = new Date();
  while (days.has(d.toDateString())) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

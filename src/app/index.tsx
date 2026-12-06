import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MODES, MODE_ORDER } from '../core/modes';
import { streakDays, todaysGoal } from '../core/progress';
import { useSessions } from '../features/sessions/useSessions';
import { api, type Health } from '../services/api';
import { Badge, Card, H1, H2, P, Row, Screen, styles as ui } from '../ui/components';
import { colors, radius, scoreColor, space } from '../ui/theme';

export default function Home() {
  const sessions = useSessions() ?? [];
  const [health, setHealth] = useState<Health | null | 'offline'>(null);
  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth('offline'));
  }, []);

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ gap: 6, marginTop: space(2) }}>
        <Row style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <H1>Speech Grok</H1>
          {health === null ? null : health === 'offline' ? (
            <Badge label="오프라인" color={colors.bad} />
          ) : health.ai === 'gemini' ? (
            <Badge label="AI 연결됨" color={colors.good} />
          ) : (
            <Badge label="데모 모드" color={colors.warn} />
          )}
        </Row>
        <P sub>말로 설명하는 힘이 실력의 증거가 되는 시대. 듣고, 분석하고, 한 번에 하나씩 코칭해요.</P>
      </View>

      <Card accent={colors.accent2}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={ui.small}>오늘의 목표</Text>
          {sessions.length ? <Text style={ui.small}>🔥 {streakDays(sessions)}일 연속 · 총 {sessions.length}회</Text> : null}
        </Row>
        <P>{todaysGoal(sessions)}</P>
      </Card>

      <H2>무엇을 연습할까요?</H2>
      <View style={{ gap: space(3) }}>
        {MODE_ORDER.map((id) => {
          const m = MODES[id];
          return (
            <Pressable
              key={id}
              onPress={() => router.push({ pathname: '/setup/[mode]', params: { mode: id } })}
              style={({ pressed }) => [s.mode, { borderColor: m.color, opacity: pressed ? 0.85 : 1 }]}
            >
              <Text style={s.emoji}>{m.emoji}</Text>
              <View style={{ flex: 1, gap: 2 }}>
                <Row style={{ alignItems: 'center' }}>
                  <Text style={s.modeTitle}>{m.title}</Text>
                  <Badge label={m.interaction === 'dialogue' ? '양방향' : '녹음 분석'} color={m.color} />
                </Row>
                <Text style={ui.small}>{m.subtitle}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {sessions.length > 0 && (
        <>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <H2>최근 세션</H2>
            <Link href="/history" style={s.link}>
              성장 기록 보기 →
            </Link>
          </Row>
          {sessions.slice(0, 3).map((x) => (
            <Pressable key={x.id} onPress={() => router.push({ pathname: '/report/[id]', params: { id: x.id } })}>
              <Card>
                <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={ui.p} numberOfLines={1}>
                      {MODES[x.mode].emoji} {x.title}
                    </Text>
                    <Text style={ui.small}>{new Date(x.createdAt).toLocaleString('ko-KR')}</Text>
                  </View>
                  <Text style={[s.score, { color: scoreColor(x.report.overall) }]}>{x.report.overall}</Text>
                </Row>
              </Card>
            </Pressable>
          ))}
        </>
      )}
      <Link href="/about" style={[s.link, { textAlign: 'center', marginTop: space(2) }]}>
        앱 정보 · 개인정보
      </Link>
    </Screen>
  );
}

const s = StyleSheet.create({
  mode: {
    flexDirection: 'row',
    gap: space(3),
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderLeftWidth: 5,
    padding: space(4),
  },
  emoji: { fontSize: 30 },
  modeTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  link: { color: colors.accent2, fontWeight: '600' },
  score: { fontSize: 22, fontWeight: '800' },
});

import { Link, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tr, type Key } from '../core/i18n';
import { LANG_ORDER, LANGUAGES } from '../core/languages';
import { MODES, MODE_ORDER } from '../core/modes';
import { streakDays, todaysGoal } from '../core/progress';
import { setUiLang, useUiLang } from '../features/settings/store';
import { useSessions } from '../features/sessions/useSessions';
import { api, type Health } from '../services/api';
import { Badge, Card, H1, H2, P, Row, Screen, styles as ui } from '../ui/components';
import { colors, radius, scoreColor, space } from '../ui/theme';

export default function Home() {
  const L = useUiLang();
  const sessions = useSessions() ?? [];
  const [health, setHealth] = useState<Health | null | 'offline'>(null);
  const [langOpen, setLangOpen] = useState(false);
  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth('offline'));
  }, []);

  const status =
    health === null ? null : health === 'offline' ? { label: tr(L, 'offline'), color: colors.bad } : health.ai === 'demo' ? { label: tr(L, 'demo'), color: colors.warn } : { label: tr(L, 'live'), color: colors.good };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ gap: 8, marginTop: space(2) }}>
        <Row style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <H1>Speech Coach</H1>
          <Row style={{ alignItems: 'center', gap: 8 }}>
            {status ? <Badge label={status.label} color={status.color} /> : null}
            <Pressable onPress={() => setLangOpen((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: langOpen }} style={s.langToggle}>
              <Text style={s.langToggleText}>
                {LANGUAGES[L].native} {langOpen ? '▴' : '▾'}
              </Text>
            </Pressable>
          </Row>
        </Row>
        {langOpen ? (
          <View style={s.langPanel}>
            {LANG_ORDER.map((code) => {
              const active = code === L;
              return (
                <Pressable
                  key={code}
                  onPress={() => {
                    setUiLang(code);
                    setLangOpen(false);
                  }}
                  accessibilityRole="button"
                  style={[s.langChip, active && s.langChipOn]}
                >
                  <Text style={[s.langText, active && { color: colors.onAccent }]}>{LANGUAGES[code].native}</Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        <P sub>{tr(L, 'tagline')}</P>
      </View>

      <Card accent={colors.accent}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={ui.small}>{tr(L, 'todayGoal')}</Text>
          {sessions.length ? (
            <Text style={ui.small}>
              {tr(L, 'streak', { n: streakDays(sessions) })} · {tr(L, 'total', { n: sessions.length })}
            </Text>
          ) : null}
        </Row>
        <P>{todaysGoal(sessions, L)}</P>
      </Card>

      <H2>{tr(L, 'pick')}</H2>
      <View style={{ gap: space(3) }}>
        {MODE_ORDER.map((id) => {
          const m = MODES[id];
          return (
            <Pressable
              key={id}
              onPress={() => router.push({ pathname: '/setup/[mode]', params: { mode: id } })}
              style={({ pressed }) => [s.mode, { borderLeftColor: m.color, opacity: pressed ? 0.85 : 1 }]}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <Row style={{ alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Text style={s.modeTitle}>{tr(L, `mode.${id}.title` as Key)}</Text>
                  <Badge label={m.interaction === 'dialogue' ? (L === 'ko' ? '대화형' : '2-way') : L === 'ko' ? '녹음' : 'Record'} color={m.color} />
                </Row>
                <Text style={ui.small}>{tr(L, `mode.${id}.subtitle` as Key)}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>

      {sessions.length > 0 && (
        <>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
            <H2>{tr(L, 'recent')}</H2>
            <Link href="/history" style={s.link}>
              {tr(L, 'seeHistory')}
            </Link>
          </Row>
          {sessions.slice(0, 3).map((x) => (
            <Pressable key={x.id} onPress={() => router.push({ pathname: '/report/[id]', params: { id: x.id } })}>
              <Card>
                <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={ui.p} numberOfLines={1}>
                      {x.title}
                    </Text>
                    <Text style={ui.small}>{new Date(x.createdAt).toLocaleString(L === 'ko' ? 'ko-KR' : undefined)}</Text>
                  </View>
                  <Text style={[s.score, { color: scoreColor(x.report.overall) }]}>{x.report.overall}</Text>
                </Row>
              </Card>
            </Pressable>
          ))}
        </>
      )}

      <View style={s.footer}>
        <Link href="/about" style={s.footerLink}>
          {tr(L, 'about')}
        </Link>
      </View>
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
    borderColor: colors.border,
    borderLeftWidth: 4,
    padding: space(4),
  },
  modeTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  link: { color: colors.accent, fontWeight: '600' },
  score: { fontSize: 22, fontWeight: '700' },
  langToggle: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  langToggleText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  langPanel: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: space(3), borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  footer: { marginTop: space(6), paddingTop: space(3), borderTopWidth: 1, borderTopColor: colors.border, alignItems: 'center' },
  footerLink: { color: colors.sub, fontSize: 13, fontWeight: '500' },
  langChip: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  langChipOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  langText: { color: colors.sub, fontSize: 13, fontWeight: '600' },
});

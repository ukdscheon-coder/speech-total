import { Link, router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Dimensions, Image, Modal, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { tr, type Key } from '../core/i18n';
import { LANG_ORDER, LANGUAGES, type LangCode } from '../core/languages';
import { MODES, MODE_ORDER } from '../core/modes';
import { streakDays, todaysGoal } from '../core/progress';
import { setUiLang, useUiLang } from '../features/settings/store';
import { useSessions } from '../features/sessions/useSessions';
import { api, type Health } from '../services/api';
import { Badge, Card, H1, H2, P, Row, Screen, styles as ui } from '../ui/components';
import { colors, radius, scoreColor, space } from '../ui/theme';

/** 언어별 국기 그림 (assets/flags) */
const FLAGS: Record<LangCode, ImageSourcePropType> = {
  ko: require('../../assets/flags/kr.png'),
  en: require('../../assets/flags/gb.png'),
  ja: require('../../assets/flags/jp.png'),
  zh: require('../../assets/flags/cn.png'),
  vi: require('../../assets/flags/vn.png'),
  es: require('../../assets/flags/es.png'),
  fr: require('../../assets/flags/fr.png'),
};

export default function Home() {
  const L = useUiLang();
  const sessions = useSessions() ?? [];
  const [health, setHealth] = useState<Health | null | 'offline'>(null);
  const [menu, setMenu] = useState<{ top: number; right: number } | null>(null);
  const buttonRef = useRef<ComponentRef<typeof View>>(null);

  useEffect(() => {
    api.health().then(setHealth).catch(() => setHealth('offline'));
  }, []);

  const status =
    health === null ? null : health === 'offline' ? { label: tr(L, 'offline'), color: colors.bad } : health.ai === 'demo' ? { label: tr(L, 'demo'), color: colors.warn } : { label: tr(L, 'live'), color: colors.good };

  /** 버튼 바로 아래에 목록을 띄우기 위해 버튼의 화면 위치를 잽니다. */
  function openMenu() {
    buttonRef.current?.measureInWindow((x, y, w, h) => {
      setMenu({ top: y + h + 6, right: Dimensions.get('window').width - (x + w) });
    });
  }
  function closeMenu() {
    setMenu(null);
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ gap: 8, marginTop: space(2) }}>
        <Row style={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <H1>Speech Coach</H1>
          <Row style={{ alignItems: 'center', gap: 8 }}>
            {status ? <Badge label={status.label} color={status.color} /> : null}
            <Pressable
              ref={buttonRef}
              onPress={() => (menu ? closeMenu() : openMenu())}
              accessibilityRole="button"
              accessibilityLabel={tr(L, 'uiLang')}
              accessibilityState={{ expanded: menu !== null }}
              style={s.langButton}
            >
              <Row style={{ alignItems: 'center', gap: 6 }}>
                <Image source={FLAGS[L]} style={s.flag} />
                <Text style={s.langButtonText}>
                  {LANGUAGES[L].native} {menu ? '▴' : '▾'}
                </Text>
              </Row>
            </Pressable>
          </Row>
        </Row>
        <P sub>{tr(L, 'tagline')}</P>
      </View>

      <Modal visible={menu !== null} transparent animationType="fade" onRequestClose={closeMenu}>
        <Pressable style={StyleSheet.absoluteFill} onPress={closeMenu} accessibilityLabel={tr(L, 'uiLang')} />
        {menu ? (
          <View style={[s.menu, { top: menu.top, right: menu.right }]} accessibilityRole="menu">
            {LANG_ORDER.map((code) => {
              const active = code === L;
              return (
                <Pressable
                  key={code}
                  onPress={() => {
                    setUiLang(code);
                    closeMenu();
                  }}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: active }}
                  style={({ pressed }) => [s.menuItem, pressed && { backgroundColor: colors.bg }]}
                >
                  <Row style={{ alignItems: 'center', gap: 10 }}>
                    <Image source={FLAGS[code]} style={s.flag} />
                    <Text style={[s.menuText, active && { color: colors.accent, fontWeight: '700' }]}>{LANGUAGES[code].native}</Text>
                  </Row>
                  {active ? <Text style={s.check}>✓</Text> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}
      </Modal>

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
  langButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  langButtonText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  flag: { width: 22, height: 15, borderRadius: 2 },
  menu: {
    position: 'absolute',
    minWidth: 160,
    paddingVertical: 4,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 16, paddingVertical: 10, paddingHorizontal: 14 },
  menuText: { color: colors.text, fontSize: 15 },
  check: { color: colors.accent, fontSize: 15, fontWeight: '700' },
  footer: { marginTop: space(6), paddingTop: space(3), borderTopWidth: 1, borderTopColor: colors.border, alignItems: 'center' },
  footerLink: { color: colors.sub, fontSize: 13, fontWeight: '500' },
});

import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { MODES, getScenario, isModeId } from '../../core/modes';
import { setDraft } from '../../features/coaching/draft';
import { Button, Card, Chip, H2, P, Row, Screen, styles as ui } from '../../ui/components';
import { colors, radius, space } from '../../ui/theme';

export default function Setup() {
  const params = useLocalSearchParams<{ mode: string }>();
  const mode = isModeId(params.mode) ? params.mode : 'presentation';
  const m = MODES[mode];
  const [scenarioId, setScenario] = useState(m.scenarios[0].id);
  const [topic, setTopic] = useState('');
  const [material, setMaterial] = useState('');
  const [maxTurns, setMaxTurns] = useState(5);
  const sc = getScenario(mode, scenarioId);

  const start = () => {
    setDraft({ mode, scenarioId, maxTurns, context: { topic: topic.trim(), material: material.trim(), language: sc.language } });
    router.push(m.interaction === 'dialogue' ? '/session/dialogue' : { pathname: '/session/monologue', params: { mode } });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: `${m.emoji} ${m.title}` }} />
      <P sub>{m.subtitle}</P>

      <Card>
        <H2>상황 선택</H2>
        <Row>
          {m.scenarios.map((x) => (
            <Chip key={x.id} label={x.label} active={x.id === scenarioId} color={m.color} onPress={() => setScenario(x.id)} />
          ))}
        </Row>
        <Text style={ui.small}>
          {m.interaction === 'dialogue' ? 'AI 역할' : '가상 청중'}: {sc.persona}
          {'\n'}중점 평가: {sc.focus.join(' · ')}
        </Text>
      </Card>

      <Card>
        <H2>주제</H2>
        <TextInput value={topic} onChangeText={setTopic} placeholder={m.topicPlaceholder} placeholderTextColor={colors.faint} style={input} />
        {m.materialLabel ? (
          <>
            <Text style={[ui.small, { marginTop: space(2) }]}>{m.materialLabel}</Text>
            <TextInput
              value={material}
              onChangeText={setMaterial}
              placeholder={m.materialPlaceholder}
              placeholderTextColor={colors.faint}
              multiline
              style={[input, { minHeight: 110, textAlignVertical: 'top' }]}
            />
          </>
        ) : null}
      </Card>

      {m.interaction === 'dialogue' ? (
        <Card>
          <H2>질문 수</H2>
          <Row>
            {[3, 5, 7].map((n) => (
              <Chip key={n} label={`${n}개`} active={maxTurns === n} color={m.color} onPress={() => setMaxTurns(n)} />
            ))}
          </Row>
          <Text style={ui.small}>AI가 질문을 소리 내어 읽고, 답변을 듣고 꼬리 질문을 이어가요. 마지막에 종합 리포트를 드려요.</Text>
        </Card>
      ) : (
        <Card>
          <Text style={ui.small}>
            {mode === 'conversation'
              ? '💡 대화 상대에게 녹음 사실을 알리고 동의를 받아 주세요. 휴대폰을 대화 사이에 두면 화자 구분이 더 정확해요.'
              : '💡 1~3분이 가장 좋아요. 최대 5분까지 녹음할 수 있어요.'}
          </Text>
        </Card>
      )}

      <View style={{ marginTop: space(2) }}>
        <Button title={m.interaction === 'dialogue' ? '대화 시작하기' : '녹음하러 가기'} color={m.color} onPress={start} />
      </View>
    </Screen>
  );
}

const input = {
  backgroundColor: colors.surface2,
  color: colors.text,
  borderRadius: radius.sm,
  borderWidth: 1,
  borderColor: colors.border,
  padding: space(3),
  fontSize: 15,
} as const;

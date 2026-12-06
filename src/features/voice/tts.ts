import * as Speech from 'expo-speech';

/** AI 질문을 소리 내어 읽기 (양방향 대화). 웹은 speechSynthesis, 네이티브는 OS TTS. */
export function speak(text: string, language: 'ko' | 'en' = 'ko', onDone?: () => void) {
  Speech.stop();
  Speech.speak(text.replace(/^\(데모\)\s*/, ''), {
    language: language === 'en' ? 'en-US' : 'ko-KR',
    rate: language === 'en' ? 0.95 : 1.0,
    onDone,
    onStopped: onDone,
    onError: onDone,
  });
}

export function stopSpeaking() {
  Speech.stop();
}

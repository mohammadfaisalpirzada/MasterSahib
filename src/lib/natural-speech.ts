'use client';

const PREFERRED_VOICE_PATTERNS = [
  /natural/i,
  /aria.*online/i,
  /jenny.*online/i,
  /ana.*online/i,
  /google us english/i,
  /google uk english female/i,
  /google uk english male/i,
  /samantha/i,
  /karen/i,
  /daniel/i,
  /serena/i,
  /zira/i,
];

function pickBestEnglishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (englishVoices.length === 0) return null;

  for (const pattern of PREFERRED_VOICE_PATTERNS) {
    const match = englishVoices.find((v) => pattern.test(v.name));
    if (match) return match;
  }

  // Prefer cloud/network voices if available, as they are typically neural/natural
  const networkVoice = englishVoices.find((v) => !v.localService);
  if (networkVoice) return networkVoice;

  const usOrUk = englishVoices.find((v) => /^en-(US|GB)$/i.test(v.lang));
  return usOrUk ?? englishVoices[0];
}

export function stopSpeaking(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
}

export function speakNaturalEnglish(
  text: string,
  onUnsupported?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onUnsupported?.();
    return;
  }

  const synth = window.speechSynthesis;
  synth.cancel();

  const speakWithVoices = () => {
    const voices = synth.getVoices();
    const utterance = new SpeechSynthesisUtterance(text);
    const bestVoice = pickBestEnglishVoice(voices);
    if (bestVoice) {
      utterance.voice = bestVoice;
      utterance.lang = bestVoice.lang;
    } else {
      utterance.lang = 'en-US';
    }
    utterance.rate = 0.96;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;
    synth.speak(utterance);
  };

  if (synth.getVoices().length > 0) {
    speakWithVoices();
  } else {
    const handleVoicesChanged = () => {
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
      speakWithVoices();
    };
    synth.addEventListener('voiceschanged', handleVoicesChanged);
    // Fallback in case voiceschanged does not fire in some browsers
    setTimeout(() => {
      synth.removeEventListener('voiceschanged', handleVoicesChanged);
      if (!synth.speaking) {
        speakWithVoices();
      }
    }, 250);
  }
}

import { useCallback, useEffect, useRef, useState } from 'react';

export interface SpeakOptions {
  rate?: number;
  pitch?: number;
  interrupt?: boolean;
}

export interface UseSpeechReturn {
  isSupported: boolean;
  isSpeaking: boolean;
  lastSpoken: string;
  speak: (text: string, options?: SpeakOptions) => void;
  stop: () => void;
  repeat: () => void;
}

export function useSpeech(): UseSpeechReturn {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [lastSpoken, setLastSpoken] = useState('');
  const lastTextRef = useRef('');
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);

    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [isSupported]);

  const speak = useCallback(
    (text: string, options: SpeakOptions = {}) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      lastTextRef.current = trimmed;
      setLastSpoken(trimmed);

      if (!isSupported) return;

      const { rate = 1.0, pitch = 1.0, interrupt = true } = options;

      if (interrupt) {
        window.speechSynthesis.cancel();
      }

      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = 'pt-BR';
      utterance.rate = rate;
      utterance.pitch = pitch;

      const ptBrVoice =
        voicesRef.current.find((v) => v.lang.toLowerCase().startsWith('pt-br')) ||
        voicesRef.current.find((v) => v.lang.toLowerCase().startsWith('pt'));

      if (ptBrVoice) {
        utterance.voice = ptBrVoice;
      }

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [isSupported],
  );

  const repeat = useCallback(() => {
    if (lastTextRef.current) {
      speak(lastTextRef.current, { interrupt: true });
    }
  }, [speak]);

  return {
    isSupported,
    isSpeaking,
    lastSpoken,
    speak,
    stop,
    repeat,
  };
}

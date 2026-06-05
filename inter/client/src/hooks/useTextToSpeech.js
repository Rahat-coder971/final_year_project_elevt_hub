import { useState, useCallback, useEffect } from 'react';

/**
 * Custom hook for Text-to-Speech (TTS) using SpeechSynthesis API.
 */
export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('ai_interview_muted') === 'true';
  });

  const toggleMute = () => {
    setIsMuted(prev => {
      const newVal = !prev;
      localStorage.setItem('ai_interview_muted', newVal);
      if (newVal) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
      }
      return newVal;
    });
  };

  const speak = useCallback((text) => {
    if (isMuted || !text) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    // Choose a professional voice
    const voices = window.speechSynthesis.getVoices();
    // Prefer "Google US English" or any "English" voice
    const voice = voices.find(v => v.name.includes('Google US English')) || 
                  voices.find(v => v.lang.startsWith('en-US')) ||
                  voices.find(v => v.lang.startsWith('en')) ||
                  voices[0];

    if (voice) utterance.voice = voice;
    utterance.rate = 1.0; // Normal speed
    utterance.pitch = 1.0;

    window.speechSynthesis.speak(utterance);
  }, [isMuted]);

  const stop = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  // Ensure voices are loaded (Chrome quirk)
  useEffect(() => {
    window.speechSynthesis.getVoices();
  }, []);

  return { speak, stop, isMuted, toggleMute, isSpeaking };
}

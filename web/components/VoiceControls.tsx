"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n";

export function speechLocale(language: string) {
  return language === "Yoruba" ? "yo-NG" : language === "Hausa" ? "ha-NG" : language === "Igbo" ? "ig-NG" : "en-NG";
}

export function VoiceInput({ onTranscript, disabled = false }: { onTranscript: (text: string) => void; disabled?: boolean }) {
  const { language } = useLanguage();
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const recognitionRef = useRef<any>(null);
  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setSeconds((n) => n + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  function toggle() {
    setError("");
    if (recording) { recognitionRef.current?.stop(); setRecording(false); return; }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) { setError("Voice input is not supported in this browser. Please type instead."); return; }
    const recognition = new SpeechRecognition();
    recognition.lang = speechLocale(language);
    recognition.continuous = false;
    recognition.interimResults = true;
    let finalText = "";
    recognition.onresult = (event: any) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) text += event.results[i][0].transcript;
      finalText = text;
    };
    recognition.onend = () => { setRecording(false); if (finalText.trim()) onTranscript(finalText.trim()); };
    recognition.onerror = (event: any) => {
      setRecording(false);
      setError(event.error === "not-allowed" ? "Microphone permission was denied. Allow it in browser settings or type instead." : "Voice recognition failed. Please try again or type.");
    };
    recognitionRef.current = recognition;
    setSeconds(0);
    try { recognition.start(); setRecording(true); } catch { setError("The microphone could not start. Please try again."); }
  }

  return (
    <div>
      <button type="button" className={`btn-ghost ${recording ? "border-red-500 bg-red-50 text-red-800" : "bg-white"}`} onClick={toggle} disabled={disabled} aria-pressed={recording}>
        {recording ? `■ Stop recording (${seconds}s)` : "🎤 Speak"}
      </button>
      {error && <p role="alert" className="mt-2 text-base font-bold text-red-800">{error}</p>}
    </div>
  );
}

export function ListenButton({ text }: { text: string }) {
  const { language } = useLanguage();
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  function toggle() {
    if (speaking) { window.speechSynthesis.cancel(); setSpeaking(false); return; }
    if (!("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = speechLocale(language);
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }
  return <button type="button" className="mt-2 min-h-[44px] rounded-lg px-3 font-bold text-leaf underline" onClick={toggle}>{speaking ? "■ Stop" : "🔊 Listen"}</button>;
}

"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

interface SoundState {
  on: boolean;
  toggle: () => void;
}

const SoundContext = createContext<SoundState>({ on: false, toggle: () => {} });

/** 音频元素放在根布局，客户端切页时不会中断；开关只控制同一个 <audio>。 */
export function SoundProvider({ children }: { children: React.ReactNode }) {
  const [on, setOn] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    setOn(window.localStorage.getItem("advent-sound") === "1");
  }, []);

  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    el.volume = 0.22;
    if (on) {
      void el.play().catch(() => {});
    } else {
      el.pause();
    }
    window.localStorage.setItem("advent-sound", on ? "1" : "0");
  }, [on]);

  return (
    <SoundContext.Provider value={{ on, toggle: () => setOn((v) => !v) }}>
      <audio ref={audio} src="/chant.mp3" loop preload="none" />
      {children}
    </SoundContext.Provider>
  );
}

export function useSound(): SoundState {
  return useContext(SoundContext);
}

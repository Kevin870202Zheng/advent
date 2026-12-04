"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "./sound-context";

export default function SoundToggle() {
  const { on, toggle } = useSound();
  return (
    <button
      className={`sound-toggle ${on ? "on" : ""}`}
      onClick={toggle}
      aria-label={on ? "Turn background chant off" : "Turn background chant on"}
      title="Gregorian chant · Veni Sancte Spiritus (public domain, Wikimedia Commons)"
    >
      {on ? <Volume2 size={13} /> : <VolumeX size={13} />}
      <span>{on ? "ON" : "OFF"}</span>
    </button>
  );
}

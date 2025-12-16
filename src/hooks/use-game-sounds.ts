"use client";

import { useEffect, useRef } from 'react';
import * as Tone from 'tone';

export function useGameSounds() {
  const synths = useRef<{ shoot?: Tone.Synth, burst?: Tone.NoiseSynth, gameOver?: Tone.Synth }>({});

  useEffect(() => {
    synths.current.shoot = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 0.1 },
    }).toDestination();
    
    synths.current.burst = new Tone.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.005, decay: 0.05, sustain: 0, release: 0.1 },
    }).toDestination();
    
    synths.current.gameOver = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.1, decay: 0.5, sustain: 0, release: 0.1 },
    }).toDestination();

    return () => {
      synths.current.shoot?.dispose();
      synths.current.burst?.dispose();
      synths.current.gameOver?.dispose();
    };
  }, []);

  const playSound = (synth: any, note?: string, duration?: Tone.Unit.Time) => {
    if (Tone.context.state !== 'running') {
      Tone.context.resume().catch(e => console.error("Could not resume audio context", e));
    }
    if (note && duration) {
        synth?.triggerAttackRelease(note, duration);
    } else if (duration) {
        synth?.triggerAttackRelease(duration);
    }
  }

  const playShootSound = () => {
    playSound(synths.current.shoot, 'C5', '8n');
  };

  const playBurstSound = () => {
    playSound(synths.current.burst, undefined, '16n');
  };

  const playGameOverSound = () => {
    if (Tone.context.state !== 'running') {
      Tone.context.resume().catch(e => console.error("Could not resume audio context", e));
    }
    const now = Tone.now();
    synths.current.gameOver?.triggerAttackRelease('C4', '8n', now);
    synths.current.gameOver?.triggerAttackRelease('G3', '8n', now + 0.2);
    synths.current.gameOver?.triggerAttackRelease('E3', '8n', now + 0.4);
    synths.current.gameOver?.triggerAttackRelease('C3', '4n', now + 0.6);
  };

  return { playShootSound, playBurstSound, playGameOverSound };
}

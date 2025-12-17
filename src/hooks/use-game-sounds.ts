"use client";

import { useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

export function useGameSounds() {
  const synths = useRef<{ 
    shoot?: Tone.NoiseSynth, 
    burst?: Tone.NoiseSynth, 
    gameOver?: Tone.Synth,
    start?: Tone.Synth,
    win?: Tone.PolySynth,
    swap?: Tone.Synth,
  }>({});

  useEffect(() => {
    Object.values(synths.current).forEach(synth => synth?.dispose());

    synths.current.shoot = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0, release: 0.1 },
    }).toDestination();
    if(synths.current.shoot) {
        synths.current.shoot.volume.value = -20;
    }
    
    synths.current.burst = new Tone.NoiseSynth({
        noise: { type: 'white' },
        envelope: { attack: 0.005, decay: 0.05, sustain: 0, release: 0.1 },
    }).toDestination();
    
    synths.current.gameOver = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.1, decay: 0.5, sustain: 0, release: 0.1 },
    }).toDestination();
    
    synths.current.start = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.05, decay: 0.2, sustain: 0.3, release: 0.5 },
    }).toDestination();
    
    synths.current.win = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsawtooth' },
      envelope: { attack: 0.1, decay: 0.2, sustain: 0.5, release: 0.8 },
    }).toDestination();

    synths.current.swap = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.2 },
    }).toDestination();
    synths.current.swap.volume.value = -10;

    return () => {
      Object.values(synths.current).forEach(synth => synth?.dispose());
    };
  }, []);

  const initAudio = useCallback(async () => {
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
  }, []);

  const playShootSound = useCallback(() => {
    initAudio().then(() => {
        synths.current.shoot?.triggerAttack();
    });
  }, [initAudio]);

  const playBurstSound = useCallback(() => {
    initAudio().then(() => {
        synths.current.burst?.triggerAttack();
    });
  }, [initAudio]);

  const playGameOverSound = useCallback(() => {
    initAudio().then(() => {
        const now = Tone.now();
        synths.current.gameOver?.triggerAttackRelease('C4', '8n', now);
        synths.current.gameOver?.triggerAttackRelease('G3', '8n', now + 0.2);
        synths.current.gameOver?.triggerAttackRelease('E3', '8n', now + 0.4);
        synths.current.gameOver?.triggerAttackRelease('C3', '4n', now + 0.6);
    });
  }, [initAudio]);
  
  const playWinSound = useCallback(() => {
    initAudio().then(() => {
        const now = Tone.now();
        synths.current.win?.triggerAttackRelease(['C4', 'E4', 'G4'], '4n', now);
        synths.current.win?.triggerAttackRelease(['G4', 'B4', 'D5'], '4n', now + 0.4);
        synths.current.win?.triggerAttackRelease(['C5', 'E5', 'G5'], '2n', now + 0.8);
    });
  }, [initAudio]);

  const playStartSound = useCallback(() => {
      initAudio().then(() => {
        const now = Tone.now();
        synths.current.start?.triggerAttackRelease('C5', '8n', now);
        synths.current.start?.triggerAttackRelease('G5', '8n', now + 0.2);
      });
  }, [initAudio]);

  const playSwapSound = useCallback(() => {
    initAudio().then(() => {
        synths.current.swap?.triggerAttackRelease('A4', '16n');
    });
  }, [initAudio]);

  return { playShootSound, playBurstSound, playGameOverSound, playStartSound, playWinSound, playSwapSound };
}

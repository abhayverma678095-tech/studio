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
    // Stop any playing sounds and dispose of old synths before creating new ones
    Object.values(synths.current).forEach(synth => {
      if (synth) {
        if (synth instanceof Tone.PolySynth) {
          synth.releaseAll();
        } else if ('triggerRelease' in synth) {
          // For mono synths, this isn't perfect but helps
          synth.triggerRelease();
        }
        synth.dispose();
      }
    });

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
      envelope: { attack: 0.05, decay: 0.2, sustain: 0.5, release: 0.4 },
    }).toDestination();
    synths.current.win.volume.value = -6;


    synths.current.swap = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.2 },
    }).toDestination();
    synths.current.swap.volume.value = -10;

    // Cleanup on component unmount
    return () => {
      Object.values(synths.current).forEach(synth => {
        if (synth) {
          if (synth instanceof Tone.PolySynth) {
            synth.releaseAll();
          }
          synth.dispose();
        }
      });
    };
  }, []);

  const initAudio = useCallback(async () => {
    if (Tone.context.state !== 'running') {
      try {
        await Tone.start();
        console.log('Audio context started');
      } catch (e) {
        console.error('Could not start audio context', e);
      }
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
        const synth = synths.current.gameOver;
        if (synth) {
            synth.triggerAttackRelease('C4', '8n', now);
            synth.triggerAttackRelease('G3', '8n', now + 0.2);
            synth.triggerAttackRelease('E3', '8n', now + 0.4);
            synth.triggerAttackRelease('C3', '4n', now + 0.6);
        }
    });
  }, [initAudio]);
  
  const playWinSound = useCallback(() => {
    initAudio().then(() => {
        const now = Tone.now();
        const synth = synths.current.win;
        if (synth) {
            synth.triggerAttackRelease('C4', '16n', now);
            synth.triggerAttackRelease('E4', '16n', now + 0.1);
            synth.triggerAttackRelease('G4', '16n', now + 0.2);
            synth.triggerAttackRelease('C5', '8n', now + 0.3);
            synth.triggerAttackRelease(['E5', 'G5'], '4n', now + 0.4);
        }
    });
  }, [initAudio]);

  const playStartSound = useCallback(() => {
      initAudio().then(() => {
        const now = Tone.now();
        const synth = synths.current.start;
        if (synth) {
            synth.triggerAttackRelease('C5', '8n', now);
            synth.triggerAttackRelease('G5', '8n', now + 0.2);
        }
      });
  }, [initAudio]);

  const playSwapSound = useCallback(() => {
    initAudio().then(() => {
        synths.current.swap?.triggerAttackRelease('A4', '16n');
    });
  }, [initAudio]);

  return { playShootSound, playBurstSound, playGameOverSound, playStartSound, playWinSound, playSwapSound };
}

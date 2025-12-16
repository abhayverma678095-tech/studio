"use client";

import { useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

export function useGameSounds() {
  const synths = useRef<{ 
    shoot?: Tone.Synth, 
    burst?: Tone.NoiseSynth, 
    gameOver?: Tone.Synth,
    start?: Tone.Synth,
    music?: Tone.Synth,
  }>({});

  const loop = useRef<Tone.Loop | null>(null);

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
    
    synths.current.start = new Tone.Synth({
        oscillator: { type: 'sine' },
        envelope: { attack: 0.05, decay: 0.2, sustain: 0.3, release: 0.5 },
    }).toDestination();
    
    synths.current.music = new Tone.Synth({
      oscillator: { type: 'fmsquare', modulationType: 'sawtooth', modulationIndex: 3, harmonicity: 3.4 },
      envelope: { attack: 0.001, decay: 0.1, sustain: 0.1, release: 0.1 }
    }).toDestination();

    const notes = ['C4', 'E4', 'G4', 'B4', 'C5', 'B4', 'G4', 'E4'];
    let noteIndex = 0;
    loop.current = new Tone.Loop(time => {
        if(synths.current.music) {
            synths.current.music.triggerAttackRelease(notes[noteIndex % notes.length], '8n', time);
            noteIndex++;
        }
    }, '4n').start(0);


    return () => {
      synths.current.shoot?.dispose();
      synths.current.burst?.dispose();
      synths.current.gameOver?.dispose();
      synths.current.start?.dispose();
      synths.current.music?.dispose();
      loop.current?.dispose();
      if(Tone.Transport.state === 'started') {
        Tone.Transport.stop();
        Tone.Transport.cancel();
      }
    };
  }, []);

  const initAudio = useCallback(async () => {
    if (Tone.context.state !== 'running') {
      await Tone.start();
      console.log('Audio context started');
    }
  }, []);

  const playSound = (synth: any, note?: string, duration?: Tone.Unit.Time) => {
    initAudio().then(() => {
        if (note && duration) {
            synth?.triggerAttackRelease(note, duration);
        } else if (duration) {
            synth?.triggerAttackRelease(duration);
        }
    });
  }

  const playShootSound = () => {
    playSound(synths.current.shoot, 'C5', '8n');
  };

  const playBurstSound = () => {
    playSound(synths.current.burst, undefined, '16n');
  };

  const playGameOverSound = () => {
    initAudio().then(() => {
        const now = Tone.now();
        synths.current.gameOver?.triggerAttackRelease('C4', '8n', now);
        synths.current.gameOver?.triggerAttackRelease('G3', '8n', now + 0.2);
        synths.current.gameOver?.triggerAttackRelease('E3', '8n', now + 0.4);
        synths.current.gameOver?.triggerAttackRelease('C3', '4n', now + 0.6);
    });
  };

  const playStartSound = () => {
      initAudio().then(() => {
        const now = Tone.now();
        synths.current.start?.triggerAttackRelease('C5', '8n', now);
        synths.current.start?.triggerAttackRelease('G5', '8n', now + 0.2);
      });
  }

  const playMusic = useCallback(() => {
    initAudio().then(() => {
        if(Tone.Transport.state !== 'started') {
            Tone.Transport.start();
        }
    });
  }, [initAudio]);

  const stopMusic = useCallback(() => {
    if(Tone.Transport.state === 'started') {
        Tone.Transport.stop();
        Tone.Transport.cancel();
    }
  }, []);

  return { playShootSound, playBurstSound, playGameOverSound, playStartSound, playMusic, stopMusic };
}

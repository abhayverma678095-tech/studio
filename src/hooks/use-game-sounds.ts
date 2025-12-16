"use client";

import { useEffect, useRef, useCallback } from 'react';
import * as Tone from 'tone';

export function useGameSounds() {
  const synths = useRef<{ 
    shoot?: Tone.NoiseSynth, 
    burst?: Tone.NoiseSynth, 
    gameOver?: Tone.Synth,
    start?: Tone.Synth,
    music?: Tone.PolySynth,
    win?: Tone.PolySynth,
    swap?: Tone.Synth,
  }>({});

  const loop = useRef<Tone.Sequence | null>(null);
  const musicVolume = useRef<Tone.Volume | null>(null);


  useEffect(() => {
    Object.values(synths.current).forEach(synth => synth?.dispose());
    loop.current?.dispose();
    musicVolume.current?.dispose();

    musicVolume.current = new Tone.Volume(-20).toDestination();

    synths.current.shoot = new Tone.NoiseSynth({
      noise: { type: 'white' },
      envelope: { attack: 0.005, decay: 0.2, sustain: 0, release: 0.15 },
    }).toDestination();
    if(synths.current.shoot) {
        synths.current.shoot.volume.value = -10;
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
    
    synths.current.music = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'amtriangle' },
      envelope: { attack: 0.1, decay: 0.3, sustain: 0.2, release: 1.2 },
    }).connect(musicVolume.current);

    synths.current.win = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'fatsawtooth' },
      envelope: { attack: 0.1, decay: 0.2, sustain: 0.5, release: 0.8 },
    }).toDestination();

    synths.current.swap = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.01, decay: 0.1, sustain: 0.1, release: 0.2 },
    }).toDestination();
    synths.current.swap.volume.value = -10;

    const melody = [
      {'time': '0:0', 'note': ['C4', 'E4', 'G4'], 'dur': '8n'},
      {'time': '0:1', 'note': ['G4', 'B4', 'D5'], 'dur': '8n'},
      {'time': '0:2', 'note': ['E4', 'G4', 'B4'], 'dur': '8n'},
      {'time': '0:3', 'note': ['D4', 'F#4', 'A4'], 'dur': '8n'},
      {'time': '1:0', 'note': ['C4', 'E4', 'G4'], 'dur': '8n'},
      {'time': '1:1', 'note': ['G4', 'B4', 'D5'], 'dur': '8n'},
      {'time': '1:2', 'note': ['A4', 'C5', 'E5'], 'dur': '4n'},
    ];
    
    loop.current = new Tone.Sequence((time, {note, dur}) => {
      synths.current.music?.triggerAttackRelease(note, dur, time);
    }, melody, '2m').start(0);
    Tone.Transport.loop = true;
    Tone.Transport.loopEnd = '2m';


    return () => {
      Object.values(synths.current).forEach(synth => synth?.dispose());
      loop.current?.dispose();
      musicVolume.current?.dispose();
      if(Tone.Transport.state === 'started') {
        Tone.Transport.stop();
        Tone.Transport.cancel();
      }
    };
  }, []);

  const initAudio = useCallback(async () => {
    if (Tone.context.state !== 'running') {
      await Tone.start();
    }
  }, []);

  const playShootSound = useCallback(() => {
    initAudio().then(() => {
        synths.current.shoot?.triggerAttackRelease('8n');
    });
  }, [initAudio]);

  const playBurstSound = useCallback(() => {
    initAudio().then(() => {
        synths.current.burst?.triggerAttack('16n');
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

  const playMusic = useCallback(() => {
    initAudio().then(() => {
        if(Tone.Transport.state !== 'started') {
            Tone.Transport.start();
        }
    });
  }, [initAudio]);

  const stopMusic = useCallback(() => {
    if(Tone.Transport.state === 'started') {
        Tone.Transport.pause();
    }
  }, []);

  const setMusicVolume = useCallback((volume: number) => {
      if (musicVolume.current) {
          musicVolume.current.volume.value = volume === -Infinity ? -Infinity : -20 + volume * 20;
      }
  }, []);

  return { playShootSound, playBurstSound, playGameOverSound, playStartSound, playMusic, stopMusic, playWinSound, playSwapSound, setMusicVolume };
}

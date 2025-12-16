"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  BUBBLE_RADIUS,
  LAUNCHER_Y,
  BUBBLE_DIAMETER,
  POINTS_PER_BUBBLE,
  BUBBLE_SPEED,
  GRID_COLS,
  GAME_OVER_ROW,
} from '@/lib/constants';
import * as logic from '@/lib/game-logic';
import type { Bubble, FloatingScore } from '@/lib/types';
import { GameOverDialog } from './GameOverDialog';
import { useGameSounds } from '@/hooks/use-game-sounds';
import { ArrowRight, Disc3, TimerIcon } from 'lucide-react';
import { Button } from '../ui/button';

const GAME_DURATION = 10 * 60; // 10 minutes in seconds

export default function Game() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [shootingBubble, setShootingBubble] = useState<Bubble | null>(null);
  const [availableBubbles, setAvailableBubbles] = useState<(Bubble | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [launcherAngle, setLauncherAngle] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [gameState, setGameState] = useState<'prestart' | 'loading' | 'ready' | 'shooting' | 'gameOver' | 'timeOver' | 'win'>('prestart');
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animationFrameId = useRef<number>();
  const timerIntervalId = useRef<NodeJS.Timeout>();
  const { playShootSound, playBurstSound, playGameOverSound, playStartSound, stopMusic, playMusic, playWinSound, playSwapSound } = useGameSounds();

  const getNextBubble = useCallback((currentBubbles: Bubble[]): Bubble => {
    return {
      id: `next-${Date.now()}-${Math.random()}`,
      x: 0,
      y: 0,
      color: logic.getRandomColor(currentBubbles.length > 0 ? currentBubbles : logic.generateInitialBubbles()),
    };
  }, []);

  const clearTimer = () => {
    if (timerIntervalId.current) {
      clearInterval(timerIntervalId.current);
      timerIntervalId.current = undefined;
    }
  }

  const startGame = useCallback(() => {
    playStartSound();
    playMusic();
    setGameState('loading');
    setScore(0);
    setFloatingScores([]);
    setShootingBubble(null);
    setTimeLeft(GAME_DURATION);
    const initialBubbles = logic.generateInitialBubbles();
    setBubbles(initialBubbles);
    setAvailableBubbles([getNextBubble(initialBubbles), getNextBubble(initialBubbles)]);
    setActiveIndex(0);
    setGameState('ready');
  }, [playStartSound, playMusic, getNextBubble]);

  const restartGame = useCallback(() => {
    clearTimer();
    stopMusic();
    setGameState('prestart');
  }, [stopMusic]);

  useEffect(() => {
    return () => {
        clearTimer();
        stopMusic();
    }
  }, [stopMusic]);

  useEffect(() => {
    if (gameState === 'ready' || gameState === 'shooting') {
      timerIntervalId.current = setInterval(() => {
        setTimeLeft(prevTime => {
          if (prevTime <= 1) {
            clearTimer();
            stopMusic();
            playGameOverSound();
            setGameState('timeOver');
            return 0;
          }
          return prevTime - 1;
        });
      }, 1000);
    } else {
      clearTimer();
    }
    return () => clearTimer();
  }, [gameState, playGameOverSound, stopMusic]);


  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (gameState !== 'ready' || !gameAreaRef.current) return;
    const rect = gameAreaRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const dx = mouseX - GAME_WIDTH / 2;
    const dy = mouseY - LAUNCHER_Y;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;

    if (angle < -80) angle = -80;
    if (angle > 80) angle = 80;
    setLauncherAngle(angle);
  };
  
  const handleShoot = () => {
    if (gameState !== 'ready' || !availableBubbles[activeIndex]) return;
    
    playShootSound();
    setGameState('shooting');
    const angleRad = (launcherAngle - 90) * (Math.PI / 180);
    
    const bubbleToShoot = availableBubbles[activeIndex];

    setShootingBubble({
      ...bubbleToShoot!,
      id: Date.now(),
      x: GAME_WIDTH / 2,
      y: LAUNCHER_Y,
      vx: Math.cos(angleRad) * BUBBLE_SPEED,
      vy: Math.sin(angleRad) * BUBBLE_SPEED,
    });
    
    const newAvailableBubbles = [...availableBubbles];
    newAvailableBubbles[activeIndex] = getNextBubble(bubbles);
    setAvailableBubbles(newAvailableBubbles);
    setActiveIndex(activeIndex === 0 ? 1 : 0);
  };
  
  const handleBubbleSelect = (index: number) => {
    if (gameState !== 'ready') return;
    if (index !== activeIndex) {
      playSwapSound();
      setActiveIndex(index);
    }
  };

  const processTurn = useCallback(async (newBubble: Bubble) => {
    const { snappedBubble, newBubbles } = logic.snapBubble(newBubble, bubbles);
    setBubbles(newBubbles);

    const matches = logic.findMatches(snappedBubble, newBubbles);
    let totalPoppedCount = 0;
    let burstCenter = { x: snappedBubble.x, y: snappedBubble.y };

    if (matches.length >= 3) {
      playBurstSound();
      totalPoppedCount += matches.length;
      
      const afterMatches = newBubbles.filter(b => !matches.find(m => m.id === b.id));
      setBubbles(logic.setBubblesPopping(newBubbles, matches));

      await new Promise(resolve => setTimeout(resolve, 300));

      const floating = logic.findFloatingBubbles(afterMatches);
      if (floating.length > 0) {
        totalPoppedCount += floating.length;
        setBubbles(logic.setBubblesPopping(afterMatches, floating));
        await new Promise(resolve => setTimeout(resolve, 300));
      }
      
      const finalBubbles = afterMatches.filter(b => !floating.find(f => f.id === b.id));
      setBubbles(finalBubbles);

      const pointsGained = totalPoppedCount * POINTS_PER_BUBBLE + (totalPoppedCount > 5 ? (totalPoppedCount - 5) * POINTS_PER_BUBBLE : 0);
      setScore(s => s + pointsGained);
      const newFloatingScore: FloatingScore = { id: Date.now(), x: burstCenter.x, y: burstCenter.y, points: pointsGained };
      setFloatingScores(fs => [...fs, newFloatingScore]);
      setTimeout(() => setFloatingScores(fs => fs.filter(f => f.id !== newFloatingScore.id)), 1000);

      if (finalBubbles.length === 0) {
        stopMusic();
        playWinSound();
        setGameState('win');
      } else if (finalBubbles.some(b => b.gridRow !== undefined && b.gridRow >= GAME_OVER_ROW)) {
        stopMusic();
        playGameOverSound();
        setGameState('gameOver');
      } else {
        setGameState('ready');
      }
    } else {
      if (newBubbles.some(b => b.gridRow !== undefined && b.gridRow >= GAME_OVER_ROW)) {
        stopMusic();
        playGameOverSound();
        setGameState('gameOver');
      } else {
        setGameState('ready');
      }
    }
  }, [bubbles, playBurstSound, playGameOverSound, stopMusic, playWinSound]);


  useEffect(() => {
    const gameLoop = () => {
      if (gameState !== 'shooting' || !shootingBubble) {
        if (animationFrameId.current) {
          cancelAnimationFrame(animationFrameId.current);
          animationFrameId.current = undefined;
        }
        return;
      }

      setShootingBubble(prev => {
        if (!prev) return null;

        let { x, y, vx, vy } = prev;
        x += vx;
        y += vy;

        if (x - BUBBLE_RADIUS < 0 || x + BUBBLE_RADIUS > GAME_WIDTH) {
          vx = -vx;
          x += vx;
        }
        if (y - BUBBLE_RADIUS < 0) {
          y = BUBBLE_RADIUS;
          processTurn({ ...prev, x, y, vx, vy });
          return null;
        }

        for (const bubble of bubbles) {
          const dist = Math.hypot(x - bubble.x, y - bubble.y);
          if (dist < BUBBLE_DIAMETER) {
            processTurn({ ...prev, x, y, vx, vy });
            return null;
          }
        }
        
        return { ...prev, x, y, vx, vy };
      });
      animationFrameId.current = requestAnimationFrame(gameLoop);
    };

    if (gameState === 'shooting') {
      animationFrameId.current = requestAnimationFrame(gameLoop);
    }

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [gameState, shootingBubble, bubbles, processTurn]);


  const trajectoryPoints = logic.calculateTrajectory(launcherAngle, GAME_WIDTH, LAUNCHER_Y);
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const launcherBubble = availableBubbles[activeIndex];

  return (
    <div className="flex flex-col items-center">
      <div className="w-full flex justify-between items-center px-4 py-2 bg-primary/10 rounded-t-lg" style={{ width: GAME_WIDTH }}>
        <h2 className="text-lg font-bold text-primary">Score: {score}</h2>
        <div className="flex items-center gap-2 text-lg font-bold text-primary">
            <TimerIcon className="h-5 w-5" />
            <span>{formatTime(timeLeft)}</span>
        </div>
        <Button onClick={restartGame} variant="ghost" size="icon"><Disc3 className="h-6 w-6" /></Button>
      </div>

      <div
        ref={gameAreaRef}
        className="relative bg-primary/5 shadow-inner overflow-hidden rounded-b-lg cursor-pointer"
        style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
        onMouseMove={handleMouseMove}
        onClick={handleShoot}
      >
        {gameState === 'prestart' && (
            <div className="absolute inset-0 bg-background/50 flex items-center justify-center cursor-default">
                <div className="text-center p-8 bg-background rounded-lg shadow-2xl animate-pop-in">
                    <h2 className="text-4xl font-bold text-primary mb-4">Get Ready...</h2>
                    <Button onClick={startGame} size="lg" className="bg-accent hover:bg-accent/90">
                        Start Game
                    </Button>
                </div>
            </div>
        )}
        {gameState === 'loading' && <div className="absolute inset-0 bg-background/50 flex items-center justify-center text-foreground cursor-default">Loading...</div>}

        {bubbles.map(bubble => (
          <div
            key={bubble.id}
            className={`absolute rounded-full transition-transform duration-300 ${bubble.isPopping ? 'animate-pop' : ''}`}
            style={{
              left: bubble.x - BUBBLE_RADIUS,
              top: bubble.y - BUBBLE_RADIUS,
              width: BUBBLE_DIAMETER,
              height: BUBBLE_DIAMETER,
              background: `radial-gradient(circle at 65% 35%, white, ${bubble.color})`,
              boxShadow: 'inset -2px -2px 5px rgba(0,0,0,0.3)',
            }}
          />
        ))}

        {shootingBubble && (
          <div
            className="absolute rounded-full"
            style={{
              left: shootingBubble.x - BUBBLE_RADIUS,
              top: shootingBubble.y - BUBBLE_RADIUS,
              width: BUBBLE_DIAMETER,
              height: BUBBLE_DIAMETER,
              background: `radial-gradient(circle at 65% 35%, white, ${shootingBubble.color})`,
              boxShadow: 'inset -2px -2px 5px rgba(0,0,0,0.3)',
            }}
          />
        )}
        
        {gameState === 'ready' && launcherBubble && (
          <>
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <polyline points={trajectoryPoints} stroke="hsl(var(--accent))" strokeWidth="2" strokeDasharray="5,5" fill="none" />
            </svg>
          
            <div
              className="absolute"
              style={{
                left: `${GAME_WIDTH / 2}px`,
                bottom: '10px',
                height: `${BUBBLE_DIAMETER * 1.5}px`,
                transformOrigin: 'bottom center',
                transform: `translateX(-50%) rotate(${launcherAngle}deg)`,
              }}
            >
             <ArrowRight className="w-8 h-8 text-accent" style={{transform: 'rotate(-90deg) translateX(30px)'}} />
            </div>

            {availableBubbles.map((bubble, index) => bubble && (
              <div
                key={bubble.id}
                className={`absolute rounded-full cursor-pointer transition-all duration-200 ${index === activeIndex ? 'border-2 border-yellow-400' : ''}`}
                style={{
                  left: GAME_WIDTH / 2 - BUBBLE_RADIUS + (index === 0 ? -BUBBLE_DIAMETER * 1.2 : BUBBLE_DIAMETER * 1.2),
                  top: LAUNCHER_Y - BUBBLE_RADIUS,
                  width: BUBBLE_DIAMETER,
                  height: BUBBLE_DIAMETER,
                  background: `radial-gradient(circle at 65% 35%, white, ${bubble.color})`,
                  boxShadow: 'inset -2px -2px 5px rgba(0,0,0,0.3)',
                  transform: index === activeIndex ? 'scale(1.1)' : 'scale(0.9)',
                  opacity: index === activeIndex ? 1 : 0.7,
                  zIndex: index === activeIndex ? 10 : 5,
                }}
                onClick={(e) => {
                    e.stopPropagation();
                    handleBubbleSelect(index);
                }}
              />
            ))}

            <div
              className="absolute rounded-full pointer-events-none"
              style={{
                left: GAME_WIDTH / 2 - BUBBLE_RADIUS,
                top: LAUNCHER_Y - BUBBLE_RADIUS,
                width: BUBBLE_DIAMETER,
                height: BUBBLE_DIAMETER,
                background: `radial-gradient(circle at 65% 35%, white, ${launcherBubble.color})`,
                boxShadow: 'inset -2px -2px 5px rgba(0,0,0,0.3)',
                opacity: 0,
              }}
            />
          </>
        )}
        
        {floatingScores.map(fs => (
          <div
            key={fs.id}
            className="absolute text-lg font-bold text-yellow-400 animate-float-up pointer-events-none"
            style={{ left: fs.x, top: fs.y }}
          >
            +{fs.points}
          </div>
        ))}
        
        <GameOverDialog
          isOpen={gameState === 'gameOver' || gameState === 'timeOver' || gameState === 'win'}
          score={score}
          onRestart={restartGame}
          reason={gameState === 'win' ? 'win' : (gameState === 'timeOver' ? 'time' : 'lose')}
          timeLeft={timeLeft}
        />
      </div>
    </div>
  );
}

"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  BUBBLE_RADIUS,
  BUBBLE_COLORS,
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
import { ArrowRight, Disc3 } from 'lucide-react';
import { Button } from '../ui/button';

export default function Game() {
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [shootingBubble, setShootingBubble] = useState<Bubble | null>(null);
  const [nextBubbleColor, setNextBubbleColor] = useState<string>('');
  const [launcherAngle, setLauncherAngle] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [gameState, setGameState] = useState<'loading' | 'ready' | 'shooting' | 'gameOver'>('loading');
  const [floatingScores, setFloatingScores] = useState<FloatingScore[]>([]);

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const animationFrameId = useRef<number>();
  const { playShootSound, playBurstSound, playGameOverSound } = useGameSounds();

  const restartGame = useCallback(() => {
    setGameState('loading');
    setScore(0);
    setFloatingScores([]);
    setShootingBubble(null);
    const initialBubbles = logic.generateInitialBubbles();
    setBubbles(initialBubbles);
    setNextBubbleColor(logic.getRandomColor(initialBubbles));
    setGameState('ready');
  }, []);

  useEffect(() => {
    restartGame();
  }, [restartGame]);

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
    if (gameState !== 'ready') return;
    
    playShootSound();
    setGameState('shooting');
    const angleRad = (launcherAngle - 90) * (Math.PI / 180);
    
    setShootingBubble({
      id: Date.now(),
      x: GAME_WIDTH / 2,
      y: LAUNCHER_Y,
      color: nextBubbleColor,
      vx: Math.cos(angleRad) * BUBBLE_SPEED,
      vy: Math.sin(angleRad) * BUBBLE_SPEED,
    });
    setNextBubbleColor(logic.getRandomColor(bubbles));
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

      if (finalBubbles.some(b => b.gridRow !== undefined && b.gridRow >= GAME_OVER_ROW)) {
        playGameOverSound();
        setGameState('gameOver');
      } else {
        setGameState('ready');
      }
    } else {
      if (newBubbles.some(b => b.gridRow !== undefined && b.gridRow >= GAME_OVER_ROW)) {
        playGameOverSound();
        setGameState('gameOver');
      } else {
        setGameState('ready');
      }
    }
  }, [bubbles, playBurstSound, playGameOverSound]);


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

        // Wall collision
        if (x - BUBBLE_RADIUS < 0 || x + BUBBLE_RADIUS > GAME_WIDTH) {
          vx = -vx;
          x += vx;
        }
        // Top collision
        if (y - BUBBLE_RADIUS < 0) {
          y = BUBBLE_RADIUS;
          processTurn({ ...prev, x, y, vx, vy });
          return null;
        }

        // Bubble collision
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

  return (
    <div className="flex flex-col items-center">
      <div className="w-full flex justify-between items-center px-4 py-2 bg-primary/10 rounded-t-lg" style={{ width: GAME_WIDTH }}>
        <h2 className="text-lg font-bold text-primary">Score: {score}</h2>
        <Button onClick={restartGame} variant="ghost" size="icon"><Disc3 className="h-6 w-6" /></Button>
      </div>

      <div
        ref={gameAreaRef}
        className="relative bg-primary/5 shadow-inner overflow-hidden rounded-b-lg"
        style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
        onMouseMove={handleMouseMove}
        onClick={handleShoot}
      >
        {gameState === 'loading' && <div className="absolute inset-0 bg-background/50 flex items-center justify-center text-foreground">Loading...</div>}

        {/* Static Bubbles */}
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

        {/* Shooting Bubble */}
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
        
        {/* Launcher and Next Bubble */}
        {gameState === 'ready' && (
          <>
            {/* Trajectory */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <polyline points={trajectoryPoints} stroke="hsl(var(--accent))" strokeWidth="2" strokeDasharray="5,5" fill="none" />
            </svg>
          
            {/* Launcher Arrow */}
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

            {/* Next Bubble */}
            <div
              className="absolute rounded-full"
              style={{
                left: GAME_WIDTH / 2 - BUBBLE_RADIUS,
                top: LAUNCHER_Y - BUBBLE_RADIUS,
                width: BUBBLE_DIAMETER,
                height: BUBBLE_DIAMETER,
                background: `radial-gradient(circle at 65% 35%, white, ${nextBubbleColor})`,
                boxShadow: 'inset -2px -2px 5px rgba(0,0,0,0.3)',
              }}
            />
          </>
        )}
        
        {/* Floating Scores */}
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
          isOpen={gameState === 'gameOver'}
          score={score}
          onRestart={restartGame}
        />
      </div>
    </div>
  );
}

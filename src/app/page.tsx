"use client";

import { useState } from 'react';
import Game from '@/components/game/Game';
import { Button } from '@/components/ui/button';

export default function Home() {
  const [gameStarted, setGameStarted] = useState(false);

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-2 sm:p-4">
      <div className="text-center mb-4">
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-primary font-headline">
          Bubble Burst Blitz
        </h1>
        <p className="text-muted-foreground mt-2 text-sm sm:text-base">
          Match colors to pop the bubbles and score high!
        </p>
      </div>
      {gameStarted ? (
        <Game />
      ) : (
        <Button onClick={() => setGameStarted(true)} size="lg" className="mt-8 bg-accent hover:bg-accent/90">
          Play Game
        </Button>
      )}
    </main>
  );
}

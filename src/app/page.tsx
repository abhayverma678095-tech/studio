"use client";

import { useState, useEffect } from 'react';
import Game from '@/components/game/Game';
import { Button } from '@/components/ui/button';
import { Settings, HelpCircle, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useGameSounds } from '@/hooks/use-game-sounds';


export default function Home() {
  const [gameStarted, setGameStarted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(true);

  const { playMusic, stopMusic, setMusicVolume } = useGameSounds();

  useEffect(() => {
    if (musicEnabled) {
      setMusicVolume(0); // Corresponds to -20dB
    } else {
      setMusicVolume(-Infinity);
    }
  }, [musicEnabled, setMusicVolume]);

  const startGame = () => {
    setGameStarted(true);
    if (musicEnabled) {
        playMusic();
    }
  }

  const handleGameEnd = () => {
    setGameStarted(false);
    stopMusic();
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-gradient-to-br from-background to-primary/20 p-4 relative overflow-hidden">
        <div className="absolute top-4 right-4 flex gap-2">
            <Button variant="ghost" size="icon" onClick={() => setShowHelp(true)}>
                <HelpCircle className="h-6 w-6 text-primary" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)}>
                <Settings className="h-6 w-6 text-primary" />
            </Button>
        </div>

      {gameStarted ? (
        <Game onGameEnd={handleGameEnd} musicEnabled={musicEnabled} />
      ) : (
        <div className="text-center flex flex-col items-center z-10 animate-pop-in">
            <div className="relative mb-4">
                <h1 className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight text-primary font-headline"
                    style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.1)' }}>
                    Bubble Burst Blitz
                </h1>
                <div className="absolute -top-4 -left-8 w-12 h-12 bg-pink-400/50 rounded-full animate-pulse" />
                <div className="absolute -bottom-4 -right-8 w-16 h-16 bg-yellow-400/50 rounded-full animate-pulse delay-500" />
                 <div className="absolute top-8 -right-12 w-8 h-8 bg-green-400/50 rounded-full animate-pulse delay-1000" />
            </div>

            <p className="text-muted-foreground mt-2 text-base sm:text-lg max-w-md">
            रंगों का मिलान करके बुलबुले फोड़ें और उच्च स्कोर प्राप्त करें!
            </p>
            <Button onClick={startGame} size="lg" className="mt-8 bg-accent hover:bg-accent/90 text-xl py-7 px-10 rounded-full shadow-lg transition-transform transform hover:scale-105">
                Play Game
            </Button>
        </div>
      )}

        <Dialog open={showHelp} onOpenChange={setShowHelp}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>How to Play</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 text-muted-foreground">
                    <p>1. Aim the launcher using your mouse.</p>
                    <p>2. Click to shoot the bubble.</p>
                    <p>3. Match 3 or more bubbles of the same color to pop them.</p>
                    <p>4. Clear all the bubbles to win the game.</p>
                    <p>5. Don't let the bubbles reach the bottom line!</p>
                    <p>6. You can swap between the two available bubbles by clicking on the one you want to use.</p>
                </div>
            </DialogContent>
        </Dialog>

        <Dialog open={showSettings} onOpenChange={setShowSettings}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Settings</DialogTitle>
                </DialogHeader>
                 <div className="flex items-center space-x-2 py-4">
                    <Switch id="music-enabled" checked={musicEnabled} onCheckedChange={setMusicEnabled} />
                    <Label htmlFor="music-enabled">Music</Label>
                </div>
            </DialogContent>
        </Dialog>

    </main>
  );
}

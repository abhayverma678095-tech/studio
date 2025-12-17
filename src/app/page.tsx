"use client";

import { useState, useEffect } from 'react';
import Game from '@/components/game/Game';
import { Button } from '@/components/ui/button';
import { Settings, HelpCircle, Moon, Sun } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';


export default function Home() {
  const [gameStarted, setGameStarted] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [theme, setTheme] = useState('dark');

   useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const startGame = () => {
    setGameStarted(true);
  }

  const handleGameEnd = () => {
    setGameStarted(false);
  }

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'dark' ? 'light' : 'dark'));
  }

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center p-4 relative overflow-hidden bg-gray-900">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-900 to-indigo-900 opacity-80"></div>
        <div 
          className="absolute bottom-0 left-0 w-full h-1/2 bg-no-repeat bg-bottom bg-contain" 
          style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%23111827' fill-opacity='1' d='M0,224L48,208C96,192,192,160,288,165.3C384,171,480,213,576,208C672,203,768,149,864,138.7C960,128,1056,160,1152,165.3C1248,171,1344,149,1392,138.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z'%3E%3C/path%3E%3C/svg%3E")`}}
        ></div>
         <div 
          className="absolute bottom-0 left-0 w-full h-2/3 bg-no-repeat bg-bottom bg-contain" 
          style={{backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 320'%3E%3Cpath fill='%231f2937' fill-opacity='0.8' d='M0,256L60,234.7C120,213,240,171,360,165.3C480,160,600,192,720,186.7C840,181,960,139,1080,128C1200,117,1320,139,1380,149.3L1440,160L1440,320L1380,320C1320,320,1200,320,1080,320C960,320,840,320,720,320C600,320,480,320,360,320C240,320,120,320,60,320L0,320Z'%3E%3C/path%3E%3C/svg%3E")`}}
        ></div>

        <div id="stars" className="absolute top-0 left-0 w-full h-full" />
        <div id="stars2" className="absolute top-0 left-0 w-full h-full" />
        <div id="stars3" className="absolute top-0 left-0 w-full h-full" />
        
        <div className="absolute top-4 right-4 flex gap-2 z-20">
            <Button variant="ghost" size="icon" onClick={() => setShowHelp(true)}>
                <HelpCircle className="h-6 w-6 text-primary" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)}>
                <Settings className="h-6 w-6 text-primary" />
            </Button>
        </div>

      {gameStarted ? (
        <Game onGameEnd={handleGameEnd} />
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
                Match colors to pop bubbles and get a high score!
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
                    <Switch id="theme-toggle" checked={theme === 'dark'} onCheckedChange={toggleTheme} />
                    <Label htmlFor="theme-toggle" className="flex items-center gap-2">
                        {theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                        {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
                    </Label>
                </div>
            </DialogContent>
        </Dialog>
    </main>
  );
}

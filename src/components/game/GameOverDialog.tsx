"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

interface GameOverDialogProps {
  isOpen: boolean;
  score: number;
  onRestart: () => void;
  reason: 'lose' | 'time' | 'win';
  timeLeft: number;
}

export function GameOverDialog({ isOpen, score, onRestart, reason, timeLeft }: GameOverDialogProps) {
  const getTitle = () => {
    if (reason === 'win') return "🎉 Congratulations! 🎉";
    if (reason === 'time') return "Time Out!";
    return "Game Over!";
  };
  
  const getDescription = () => {
    const timeTaken = 10 * 60 - timeLeft;
    const minutes = Math.floor(timeTaken / 60);
    const seconds = timeTaken % 60;
    const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    if (reason === 'win') {
      return (
        <span>
          You cleared all the bubbles in <span className="font-bold text-foreground">{timeString}</span>! Your final score is <span className="font-bold text-foreground text-xl mx-1">{score}</span>.
        </span>
      );
    }
    if (reason === 'time') {
      return (
        <span>
          You ran out of time! Your final score is <span className="font-bold text-foreground text-xl mx-1">{score}</span>.
        </span>
      );
    }
    return (
      <span>
        You scored <span className="font-bold text-foreground text-xl mx-1">{score}</span> points!
      </span>
    );
  };


  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center text-3xl font-bold text-primary">
            {getTitle()}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-lg">
            {getDescription()}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction asChild>
            <Button onClick={onRestart} className="w-full bg-accent hover:bg-accent/90">
              Restart
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

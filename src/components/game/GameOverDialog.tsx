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
}

export function GameOverDialog({ isOpen, score, onRestart, reason }: GameOverDialogProps) {
  const titleText = reason === 'time' ? 'Time Out!' : 'Game Over!';
  const description = reason === 'time'
    ? 'You ran out of time!'
    : `You scored ${score} points!`;

  return (
    <AlertDialog open={isOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center text-3xl font-bold text-primary">
            {titleText}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-center text-lg">
            {description}
            {reason !== 'time' && (
              <>
                You scored
                <span className="font-bold text-foreground text-xl mx-2">{score}</span>
                points!
              </>
            )}
            {reason === 'time' && (
              <>
                 Your final score is
                <span className="font-bold text-foreground text-xl mx-2">{score}</span>.
              </>
            )}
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

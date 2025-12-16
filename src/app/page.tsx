import Game from '@/components/game/Game';

export default function Home() {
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
      <Game />
    </main>
  );
}

"use client";

import React from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "../ui/button";

interface WinDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  moves: number;
  time: number;
  onPlayAgain: () => void;
  hasNextLevel: boolean;
  onNextLevel: () => void;
}

const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
};

export default function WinDialog({
  isOpen,
  onOpenChange,
  moves,
  time,
  onPlayAgain,
  hasNextLevel,
  onNextLevel,
}: WinDialogProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-center text-2xl text-accent">Congratulations!</AlertDialogTitle>
          <AlertDialogDescription className="text-center">
            <div>
              You solved the puzzle.
              <div className="flex justify-center gap-8 mt-4">
                  <div>
                      <p className="text-2xl font-bold text-foreground">{moves}</p>
                      <p className="text-xs text-muted-foreground">MOVES</p>
                  </div>
                  <div>
                      <p className="text-2xl font-bold text-foreground">{formatTime(time)}</p>
                      <p className="text-xs text-muted-foreground">TIME</p>
                  </div>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:justify-center gap-2">
            <Button variant="outline" onClick={() => { onOpenChange(false); onPlayAgain(); }}>Play Again</Button>
            {hasNextLevel && <Button onClick={() => { onOpenChange(false); onNextLevel(); }}>Next Level</Button>}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

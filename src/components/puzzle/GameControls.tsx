"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Shuffle, Timer, GripVertical, Trash2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface GameControlsProps {
  status: string;
  moves: number;
  time: number;
  gridSize: number;
  onShuffle: () => void;
  onDifficultyChange: (size: number) => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  uploadState: {
    progress: number | null;
    isProcessing: boolean;
    processedCount: number;
  };
  onRemoveClick: () => void;
  canRemove: boolean;
}

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
};

export default function GameControls({
  status,
  moves,
  time,
  gridSize,
  onShuffle,
  onDifficultyChange,
  onFileChange,
  uploadState,
  onRemoveClick,
  canRemove,
}: GameControlsProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const { progress, isProcessing, processedCount } = uploadState;
  const isLoading = status === 'loading' || progress !== null;

  const getUploadLabel = () => {
    if (progress === null) return "";
    if (progress < 100) return `Uploading... ${progress}%`;
    if (isProcessing) return `Processing... (${processedCount} images found)`;
    return "Upload complete";
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Game Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-md">
            <Timer className="w-6 h-6 mb-2 text-accent" />
            <span className="text-2xl font-bold font-mono">{formatTime(time)}</span>
            <span className="text-xs text-muted-foreground">TIME</span>
          </div>
          <div className="flex flex-col items-center justify-center p-4 bg-muted rounded-md">
            <GripVertical className="w-6 h-6 mb-2 text-accent" />
            <span className="text-2xl font-bold font-mono">{moves}</span>
            <span className="text-xs text-muted-foreground">MOVES</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="difficulty">Difficulty</Label>
          <Select
            value={String(gridSize)}
            onValueChange={(val) => onDifficultyChange(Number(val))}
            disabled={isLoading}
          >
            <SelectTrigger id="difficulty" className="w-full">
              <SelectValue placeholder="Select difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">Easy (3x3)</SelectItem>
              <SelectItem value="4">Medium (4x4)</SelectItem>
              <SelectItem value="5">Hard (5x5)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2">
           <Button
            onClick={onShuffle}
            className="w-full"
            variant="secondary"
            disabled={isLoading}
          >
            <Shuffle className="mr-2 h-4 w-4" />
            Shuffle
          </Button>
          <Button
            onClick={() => fileInputRef.current?.click()}
            className="w-full"
            disabled={isLoading}
          >
            <Upload className="mr-2 h-4 w-4" />
            Upload
          </Button>
          <Input
            type="file"
            ref={fileInputRef}
            onChange={onFileChange}
            className="hidden"
            accept="image/png, image/jpeg, image/webp, application/zip"
            disabled={isLoading}
            multiple
          />
        </div>
         <Button
            onClick={onRemoveClick}
            className="w-full"
            variant="destructive"
            disabled={isLoading || !canRemove}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Remove Images
          </Button>
        {progress !== null && (
          <div className="space-y-2">
            <Label>
              {getUploadLabel()}
            </Label>
            <Progress value={progress} className={isProcessing ? "animate-pulse" : ""} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

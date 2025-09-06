"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { unzipFile } from "@/app/actions";
import { shuffle, isSolved, PUZZLE_DIMENSIONS, getMovableTiles } from "@/lib/puzzle";
import { type Tile } from "@/lib/puzzle";
import GameControls from "@/components/puzzle/GameControls";
import PuzzleBoard from "@/components/puzzle/PuzzleBoard";
import LevelThumbnails from "@/components/puzzle/LevelThumbnails";
import WinDialog from "@/components/puzzle/WinDialog";
import { Loader2 } from "lucide-react";
import RemoveImageDialog from "@/components/puzzle/RemoveImageDialog";
import AddImagesDialog from "@/components/puzzle/AddImagesDialog";


type GameStatus = "idle" | "playing" | "solved" | "loading";
type UploadState = {
  progress: number | null;
  isProcessing: boolean;
};

const DEFAULT_IMAGE = "https://picsum.photos/600/600?grayscale";

export default function Home() {
  const [status, setStatus] = useState<GameStatus>("idle");
  const [gridSize, setGridSize] = useState(3);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [levels, setLevels] = useState<string[]>([]);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [uploadState, setUploadState] = useState<UploadState>({ progress: null, isProcessing: false });
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [isAddImagesDialogOpen, setIsAddImagesDialogOpen] = useState(false);
  const [newImagesFromZip, setNewImagesFromZip] = useState<string[]>([]);

  const { toast } = useToast();

  const imageSrc = useMemo(() => levels[currentLevelIndex] || DEFAULT_IMAGE, [levels, currentLevelIndex]);

  // Load from localStorage
  useEffect(() => {
    try {
      const savedState = localStorage.getItem("puzzleFlowState");
      if (savedState) {
        const {
          gridSize: savedGrid,
          moves: savedMoves,
          time: savedTime,
          levels: savedLevels,
          currentLevelIndex: savedLevelIndex,
          tiles: savedTiles,
          status: savedStatus
        } = JSON.parse(savedState);

        setGridSize(savedGrid);
        setLevels(savedLevels && savedLevels.length > 0 ? savedLevels : [DEFAULT_IMAGE]);
        setCurrentLevelIndex(savedLevelIndex);
        
        if (savedStatus === 'playing' || savedStatus === 'solved') {
          setTiles(savedTiles);
          setMoves(savedMoves);
          setTime(savedTime);
          setStatus(savedStatus);
        } else {
           setStatus("idle");
        }
      } else {
        setLevels([DEFAULT_IMAGE]);
      }
    } catch (error) {
      console.error("Failed to load state from localStorage", error);
      setLevels([DEFAULT_IMAGE]);
    }
  }, []);

  // Save to localStorage
  useEffect(() => {
    if (status === 'idle' && levels.length === 0) return;
    try {
      const stateToSave = {
        gridSize,
        moves,
        time,
        levels,
        currentLevelIndex,
        tiles,
        status,
      };
      localStorage.setItem("puzzleFlowState", JSON.stringify(stateToSave));
    } catch (error) {
      console.error("Failed to save state to localStorage", error);
    }
  }, [gridSize, moves, time, levels, currentLevelIndex, tiles, status]);


  const createPuzzle = useCallback((forceShuffle = false) => {
    if (!imageSrc) return;

    if (status !== 'playing' || forceShuffle) {
      setStatus("loading");
      const newTiles = Array.from({ length: gridSize * gridSize }, (_, i) => ({
        value: i,
        index: i,
      }));
      setTiles(shuffle(newTiles, gridSize));
      setMoves(0);
      setTime(0);
      setStatus("playing");
    }
  }, [gridSize, imageSrc, status]);
  
  useEffect(() => {
    if (imageSrc) {
        createPuzzle();
    }
  }, [imageSrc, gridSize]);


  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (status === "playing") {
      timer = setInterval(() => {
        setTime((prevTime) => prevTime + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [status]);

  const handleTileClick = (tileValue: number) => {
    if (status !== "playing") return;

    const tileIndex = tiles.findIndex(t => t.value === tileValue);
    const emptyTileIndex = tiles.findIndex(t => t.value === gridSize * gridSize - 1);
    
    const movableTiles = getMovableTiles(tiles, gridSize);
    if (!movableTiles.some(t => t.value === tileValue)) return;
    
    const newTiles = [...tiles];
    [newTiles[tileIndex], newTiles[emptyTileIndex]] = [newTiles[emptyTileIndex], newTiles[tileIndex]];

    setTiles(newTiles);
    setMoves((prev) => prev + 1);

    if (isSolved(newTiles)) {
      setStatus("solved");
    }
  };
  
  const handleAddImages = (imagesToAdd: string[]) => {
    const newLevels = levels[0] === DEFAULT_IMAGE ? imagesToAdd : [...levels, ...imagesToAdd];
    setLevels(newLevels);
    setCurrentLevelIndex(levels[0] === DEFAULT_IMAGE ? 0 : levels.length);
    setStatus("idle");
    toast({ title: "Success", description: `${imagesToAdd.length} images loaded.` });
    setNewImagesFromZip([]);
    setIsAddImagesDialogOpen(false);
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus("loading");
    setUploadState({ progress: 0, isProcessing: false });

    const reader = new FileReader();
    
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentLoaded = Math.round((event.loaded / event.total) * 100);
        setUploadState(prev => ({ ...prev, progress: percentLoaded }));
      }
    };

    reader.onloadstart = () => {
      setUploadState({ progress: 0, isProcessing: false });
    };

    reader.onload = async (event) => {
      setUploadState(prev => ({ ...prev, progress: 100 }));
      const dataUri = event.target?.result as string;
      if (file.type.startsWith("image/")) {
        setUploadState({ progress: null, isProcessing: false });
        const newLevels = levels[0] === DEFAULT_IMAGE ? [dataUri] : [...levels, dataUri];
        setLevels(newLevels);
        setCurrentLevelIndex(newLevels.length - 1);
        setStatus("idle");
      } else if (file.type === "application/zip" || file.name.endsWith(".zip")) {
        try {
          setUploadState(prev => ({...prev, isProcessing: true }));
          const result = await unzipFile(dataUri);
          if (result.success && result.data && result.data.length > 0) {
            setNewImagesFromZip(result.data);
            setIsAddImagesDialogOpen(true);
          } else {
            throw new Error(result.error || "No images found in ZIP.");
          }
        } catch (error: any) {
          console.error(error);
          toast({ variant: "destructive", title: "Error", description: error.message || "Could not process ZIP file." });
        } finally {
            setUploadState({ progress: null, isProcessing: false });
            setStatus(tiles.length > 0 ? "playing" : "idle");
        }
      } else {
        toast({ variant: "destructive", title: "Invalid File", description: "Please upload an image or a ZIP file." });
        setUploadState({ progress: null, isProcessing: false });
        setStatus(tiles.length > 0 ? "playing" : "idle");
      }
    };

    reader.onerror = () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to read file." });
        setUploadState({ progress: null, isProcessing: false });
        setStatus(tiles.length > 0 ? "playing" : "idle");
    }

    reader.readAsDataURL(file);
    e.target.value = "";
  };
  
  const handleShuffle = () => {
    createPuzzle(true);
  };

  const handleDifficultyChange = (newSize: number) => {
    setGridSize(newSize);
    setStatus('idle');
  };

  const handleLevelChange = (index: number) => {
    if(index === currentLevelIndex) {
      return;
    }
    setCurrentLevelIndex(index);
    setStatus('idle');
  }

  const handleLevelsRemove = (indicesToRemove: number[]) => {
    const newLevels = levels.filter((_, index) => !indicesToRemove.includes(index));
    
    if (newLevels.length === 0) {
      setLevels([DEFAULT_IMAGE]);
      setCurrentLevelIndex(0);
    } else {
      setLevels(newLevels);
      // Adjust currentLevelIndex if the current or a preceding level was removed
      const removedBeforeCount = indicesToRemove.filter(i => i < currentLevelIndex).length;
      let newIndex = currentLevelIndex - removedBeforeCount;
      if (indicesToRemove.includes(currentLevelIndex)) {
        newIndex = 0; // If current was removed, default to first image
      }
      setCurrentLevelIndex(Math.max(0, newIndex));
    }
    setStatus('idle');
    toast({
      title: 'Images Removed',
      description: `${indicesToRemove.length} image(s) have been removed.`,
    });
  };

  const puzzleDimensions = PUZZLE_DIMENSIONS[gridSize] || PUZZLE_DIMENSIONS[3];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 font-headline">
      <main className="w-full max-w-7xl mx-auto flex flex-col items-center gap-8">
        <div className="text-center">
            <h1 className="text-5xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
                PuzzleFlow
            </h1>
            <p className="text-muted-foreground mt-2">The intelligent sliding puzzle game</p>
        </div>

        <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-1">
            <GameControls
              status={status}
              moves={moves}
              time={time}
              gridSize={gridSize}
              onShuffle={handleShuffle}
              onDifficultyChange={handleDifficultyChange}
              onFileChange={handleFileChange}
              uploadState={uploadState}
              onRemoveClick={() => setIsRemoveDialogOpen(true)}
              canRemove={levels.length > 1 || levels[0] !== DEFAULT_IMAGE}
            />
          </div>

          <div className="lg:col-span-2 w-full flex flex-col items-center gap-4">
            {status === 'loading' && uploadState.progress === null ? (
               <div style={{width: puzzleDimensions.board, height: puzzleDimensions.board}} className="flex items-center justify-center bg-card rounded-lg">
                  <Loader2 className="h-16 w-16 animate-spin text-accent" />
               </div>
            ): (
              <PuzzleBoard
                tiles={tiles}
                gridSize={gridSize}
                imageSrc={imageSrc}
                onTileClick={handleTileClick}
                status={status}
              />
            )}
            {levels.length > 0 && (
              <LevelThumbnails
                levels={levels}
                currentLevelIndex={currentLevelIndex}
                onLevelSelect={handleLevelChange}
              />
            )}
          </div>
        </div>
      </main>

      <WinDialog
        isOpen={status === "solved"}
        onOpenChange={(open) => {
          if (!open) setStatus("playing");
        }}
        moves={moves}
        time={time}
        onPlayAgain={handleShuffle}
        hasNextLevel={currentLevelIndex < levels.length - 1}
        onNextLevel={() => handleLevelChange(currentLevelIndex + 1)}
      />
      <RemoveImageDialog
        isOpen={isRemoveDialogOpen}
        onOpenChange={setIsRemoveDialogOpen}
        levels={levels}
        onRemove={handleLevelsRemove}
      />
      <AddImagesDialog
        isOpen={isAddImagesDialogOpen}
        onOpenChange={(open) => {
          if(!open) {
            setNewImagesFromZip([]);
          }
          setIsAddImagesDialogOpen(open)
        }}
        images={newImagesFromZip}
        onConfirm={() => handleAddImages(newImagesFromZip)}
       />
    </div>
  );
}

    
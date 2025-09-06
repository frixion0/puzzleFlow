"use client";

import React, { useState, useEffect, useCallback, useMemo, useTransition } from "react";
import { useToast } from "@/hooks/use-toast";
import { streamUnzipFile } from "@/app/actions";
import { shuffle, isSolved, PUZZLE_DIMENSIONS, getMovableTiles } from "@/lib/puzzle";
import { type Tile } from "@/lib/puzzle";
import { db } from "@/lib/idb";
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
  processedCount: number;
};

const DEFAULT_IMAGE = "https://picsum.photos/600/600?grayscale";

export default function Home() {
  const [status, setStatus] = useState<GameStatus>("idle");
  const [gridSize, setGridSize] = useState(3);
  const [tiles, setTiles] = useState<Tile[]>([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [levels, setLevels] = useState<string[]>([DEFAULT_IMAGE]);
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [uploadState, setUploadState] = useState<UploadState>({ progress: null, isProcessing: false, processedCount: 0 });
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [isAddImagesDialogOpen, setIsAddImagesDialogOpen] = useState(false);
  const [newImagesFromZip, setNewImagesFromZip] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const { toast } = useToast();

  const imageSrc = useMemo(() => levels[currentLevelIndex] || DEFAULT_IMAGE, [levels, currentLevelIndex]);

  // Load from localStorage and IndexedDB
  useEffect(() => {
    async function loadState() {
      try {
        // Load non-image state from localStorage
        const savedState = localStorage.getItem("puzzleFlowState");
        if (savedState) {
          const {
            gridSize: savedGrid,
            moves: savedMoves,
            time: savedTime,
            tiles: savedTiles,
            status: savedStatus,
            currentLevelIndex: savedLevelIndex,
          } = JSON.parse(savedState);

          setGridSize(savedGrid);
          
          // Ensure savedLevelIndex is valid for the levels that will be loaded
          // We will set it after levels are loaded.
        }

        // Load images from IndexedDB
        const savedLevels = await db.getLevels();
        if (savedLevels.length > 0) {
            setLevels(savedLevels);
            const savedState = localStorage.getItem("puzzleFlowState");
            if (savedState) {
              const { currentLevelIndex: savedLevelIndex, status: savedStatus, tiles: savedTiles, moves: savedMoves, time: savedTime } = JSON.parse(savedState);
              if (savedLevelIndex < savedLevels.length) {
                setCurrentLevelIndex(savedLevelIndex);
              } else {
                setCurrentLevelIndex(0);
              }
               if (savedStatus === 'playing' && savedTiles && savedTiles.length > 0) {
                 setTiles(savedTiles);
                 setMoves(savedMoves);
                 setTime(savedTime);
                 setStatus(savedStatus);
              } else {
                 setStatus("idle");
              }
            }
        } else {
            setLevels([DEFAULT_IMAGE]);
            setCurrentLevelIndex(0);
            setStatus('idle');
        }

      } catch (error) {
        console.error("Failed to load state", error);
        // Reset to a default state on error
        setLevels([DEFAULT_IMAGE]);
        setCurrentLevelIndex(0);
        setStatus('idle');
      }
    }
    loadState();
  }, []);

  // Save to localStorage and IndexedDB
  useEffect(() => {
    // Save non-image state to localStorage
    try {
      if (status === 'idle') {
        const stateToSave = { gridSize, currentLevelIndex, status, tiles: [], moves: 0, time: 0 };
        localStorage.setItem("puzzleFlowState", JSON.stringify(stateToSave));
      } else {
        const stateToSave = {
          gridSize,
          moves,
          time,
          tiles,
          status,
          currentLevelIndex,
        };
        localStorage.setItem("puzzleFlowState", JSON.stringify(stateToSave));
      }
    } catch (error) {
      console.error("Failed to save state to localStorage", error);
    }
    
    // Save images to IndexedDB
    db.saveLevels(levels);

  }, [gridSize, moves, time, tiles, status, levels, currentLevelIndex]);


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
    if (imageSrc && status === 'idle') {
        createPuzzle();
    }
  }, [imageSrc, gridSize, status, createPuzzle]);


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
    if (imagesToAdd.length === 0) {
      setIsAddImagesDialogOpen(false);
      return;
    };
    const newLevels = levels[0] === DEFAULT_IMAGE ? imagesToAdd : [...levels, ...imagesToAdd];
    setLevels(newLevels);
    setCurrentLevelIndex(levels[0] === DEFAULT_IMAGE ? 0 : levels.length);
    setStatus("idle");
    toast({ title: "Success", description: `${imagesToAdd.length} image(s) loaded.` });
    setNewImagesFromZip([]);
    setIsAddImagesDialogOpen(false);
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const imageFiles: File[] = [];
    let zipFile: File | null = null;

    for (const file of Array.from(files)) {
      if (file.type.startsWith("image/")) {
        imageFiles.push(file);
      } else if (file.type === "application/zip" || file.name.endsWith(".zip")) {
        zipFile = file;
        break; // Process only one zip file at a time
      }
    }

    // Process image files
    if (imageFiles.length > 0) {
      const dataUris: string[] = [];
      const readerPromises = imageFiles.map(file => {
        return new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => resolve(event.target?.result as string);
          reader.onerror = (error) => reject(error);
          reader.readAsDataURL(file);
        });
      });
      try {
        const results = await Promise.all(readerPromises);
        dataUris.push(...results);
        handleAddImages(dataUris);
      } catch (error) {
        console.error(error);
        toast({ variant: "destructive", title: "Error", description: "Could not read one or more image files." });
      }
    }

    // Process zip file
    if (zipFile) {
        await handleZipFile(zipFile);
    }
    
    e.target.value = ""; // Reset file input
  };

  const handleZipFile = async (file: File) => {
     setStatus("loading");
    setUploadState({ progress: 0, isProcessing: false, processedCount: 0 });
    setNewImagesFromZip([]);

    const reader = new FileReader();
    
    reader.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentLoaded = Math.round((event.loaded / event.total) * 100);
        setUploadState(prev => ({ ...prev, progress: percentLoaded }));
      }
    };

    reader.onloadstart = () => {
      setUploadState({ progress: 0, isProcessing: false, processedCount: 0 });
    };

    reader.onload = async (event) => {
      setUploadState(prev => ({ ...prev, progress: 100, isProcessing: true }));
      const dataUri = event.target?.result as string;

      try {
        setIsAddImagesDialogOpen(true);
        startTransition(async () => {
            const stream = await streamUnzipFile(dataUri);
            for await (const {imageDataUri} of stream) {
                if(imageDataUri) {
                    setNewImagesFromZip(prev => [...prev, imageDataUri]);
                    setUploadState(prev => ({...prev, processedCount: prev.processedCount + 1}));
                }
            }
        });
      } catch (error: any) {
        console.error(error);
        toast({ variant: "destructive", title: "Error", description: error.message || "Could not process ZIP file." });
        setIsAddImagesDialogOpen(false);
        setNewImagesFromZip([]);
      } finally {
        setUploadState(prev => ({ ...prev, isProcessing: false }));
        setStatus(tiles.length > 0 ? "playing" : "idle");
      }
    };

    reader.onerror = () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to read file." });
        setUploadState({ progress: null, isProcessing: false, processedCount: 0 });
        setStatus(tiles.length > 0 ? "playing" : "idle");
    }

    reader.readAsDataURL(file);
  }
  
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
            {(status === 'loading' && uploadState.progress === null) || isPending ? (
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
            setUploadState(prev => ({ ...prev, isProcessing: false, processedCount: 0 }));
          }
          setIsAddImagesDialogOpen(open)
        }}
        images={newImagesFromZip}
        onConfirm={() => handleAddImages(newImagesFromZip)}
        isProcessing={isPending}
        processedCount={uploadState.processedCount}
       />
    </div>
  );
}

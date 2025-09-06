"use client";

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { type Tile, PUZZLE_DIMENSIONS, getMovableTiles } from '@/lib/puzzle';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface PuzzleBoardProps {
  tiles: Tile[];
  gridSize: number;
  imageSrc: string;
  onTileClick: (tileValue: number) => void;
  status: 'idle' | 'playing' | 'solved' | 'loading';
}

export default function PuzzleBoard({
  tiles,
  gridSize,
  imageSrc,
  onTileClick,
  status,
}: PuzzleBoardProps) {
  const puzzleDimensions = PUZZLE_DIMENSIONS[gridSize];
  const TILE_SIZE = puzzleDimensions.tile;
  const BOARD_SIZE = puzzleDimensions.board;
  const GAP = puzzleDimensions.gap;
  
  const emptyTileValue = gridSize * gridSize - 1;
  
  const movableTiles = useMemo(() => {
    if (status !== 'playing') return [];
    return getMovableTiles(tiles, gridSize);
  }, [tiles, gridSize, status]);

  return (
    <div
      className="relative bg-card rounded-lg shadow-lg p-2"
      style={{ width: BOARD_SIZE, height: BOARD_SIZE }}
    >
      <AnimatePresence>
        {tiles.map((tile, i) => {
          const isEmpty = tile.value === emptyTileValue;
          const currentPos = tiles.findIndex(t => t.value === tile.value);
          const y = Math.floor(currentPos / gridSize);
          const x = currentPos % gridSize;

          const originalY = Math.floor(tile.value / gridSize);
          const originalX = tile.value % gridSize;

          const isMovable = movableTiles.some(t => t.value === tile.value);

          return (
            <motion.div
              key={tile.value}
              onClick={() => onTileClick(tile.value)}
              className={cn(
                "absolute rounded-md overflow-hidden",
                status === 'playing' && isMovable && "cursor-pointer hover:scale-105 active:scale-95",
                status === 'solved' && "cursor-default",
              )}
              initial={{
                x: x * (TILE_SIZE + GAP) + GAP,
                y: y * (TILE_SIZE + GAP) + GAP,
              }}
              animate={{
                x: x * (TILE_SIZE + GAP) + GAP,
                y: y * (TILE_SIZE + GAP) + GAP,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={{
                width: TILE_SIZE,
                height: TILE_SIZE,
              }}
            >
              {!isEmpty && (
                <div
                  className="w-full h-full bg-cover bg-no-repeat rounded-md shadow-inner"
                  style={{
                    backgroundImage: `url(${imageSrc})`,
                    backgroundSize: `${BOARD_SIZE}px ${BOARD_SIZE}px`,
                    backgroundPosition: `-${originalX * (TILE_SIZE + GAP) + (originalX > 0 ? GAP : 0)}px -${originalY * (TILE_SIZE + GAP) + (originalY > 0 ? GAP : 0)}px`,
                  }}
                />
              )}
               {status === 'solved' && isEmpty && (
                 <div
                  className="w-full h-full bg-cover bg-no-repeat rounded-md shadow-inner"
                  style={{
                    backgroundImage: `url(${imageSrc})`,
                    backgroundSize: `${BOARD_SIZE}px ${BOARD_SIZE}px`,
                    backgroundPosition: `-${originalX * (TILE_SIZE + GAP)}px -${originalY * (TILE_SIZE + GAP)}px`,
                  }}
                />
               )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { CheckCircle2, Circle, Trash } from "lucide-react";

interface RemoveImageDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  levels: string[];
  onRemove: (indicesToRemove: number[]) => void;
}

const DEFAULT_IMAGE = "https://picsum.photos/600/600?grayscale";

export default function RemoveImageDialog({
  isOpen,
  onOpenChange,
  levels,
  onRemove,
}: RemoveImageDialogProps) {
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const customLevels = useMemo(() => {
    return levels
      .map((src, index) => ({ src, index }))
      .filter(level => level.src !== DEFAULT_IMAGE);
  }, [levels]);

  const handleToggleSelect = (index: number) => {
    setSelectedIndices((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };
  
  const handleSelectAll = () => {
    setSelectedIndices(customLevels.map(level => level.index));
  }
  
  const handleClearSelection = () => {
    setSelectedIndices([]);
  }

  const handleRemove = () => {
    onRemove(selectedIndices);
    setSelectedIndices([]);
    onOpenChange(false);
  };

  const handleCancel = () => {
    setSelectedIndices([]);
    onOpenChange(false);
  }

  const isDefaultImage = levels.length === 1 && levels[0] === DEFAULT_IMAGE;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Remove Images</DialogTitle>
          <DialogDescription>
            Select the images you want to remove from your puzzle collection. The default image cannot be removed.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleSelectAll} disabled={customLevels.length === 0}>
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Select All ({customLevels.length})
            </Button>
            <Button variant="outline" size="sm" onClick={handleClearSelection} disabled={selectedIndices.length === 0}>
                <Circle className="mr-2 h-4 w-4" />
                Clear Selection
            </Button>
        </div>
        <ScrollArea className="h-96 w-full rounded-md border">
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {isDefaultImage ? (
                <div className="col-span-full flex items-center justify-center h-full text-muted-foreground">
                    No custom images to remove.
                </div>
            ) : levels.map((src, index) => {
                const isDefault = src === DEFAULT_IMAGE;
                return (
                  <button
                    key={index}
                    onClick={() => !isDefault && handleToggleSelect(index)}
                    disabled={isDefault}
                    className={cn(
                      "relative aspect-square rounded-md overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                      selectedIndices.includes(index) && "ring-2 ring-destructive ring-offset-2 ring-offset-background",
                      isDefault && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <Image
                      src={src}
                      alt={`Level ${index + 1}`}
                      fill
                      sizes="150px"
                      className="object-cover transition-opacity group-hover:opacity-80"
                    />
                     {selectedIndices.includes(index) && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <CheckCircle2 className="h-8 w-8 text-destructive" />
                      </div>
                    )}
                    {isDefault && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-xs text-white p-2 text-center">Default Image</div>
                    )}
                  </button>
                )
            })}
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>Cancel</Button>
          <Button
            variant="destructive"
            onClick={handleRemove}
            disabled={selectedIndices.length === 0}
          >
            <Trash className="mr-2 h-4 w-4" />
            Remove ({selectedIndices.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

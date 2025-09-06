"use client";

import React, { useState } from "react";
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
import { CheckCircle2 } from "lucide-react";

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

  const handleToggleSelect = (index: number) => {
    // Prevent removing the default image
    if (levels.length === 1 && levels[0] === DEFAULT_IMAGE) return;

    setSelectedIndices((prev) =>
      prev.includes(index)
        ? prev.filter((i) => i !== index)
        : [...prev, index]
    );
  };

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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Remove Images</DialogTitle>
          <DialogDescription>
            Select the images you want to remove from your puzzle collection.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-96 w-full rounded-md border">
          <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {isDefaultImage ? (
                <div className="col-span-full flex items-center justify-center h-full text-muted-foreground">
                    No custom images to remove.
                </div>
            ) : levels.map((src, index) => (
              <button
                key={index}
                onClick={() => handleToggleSelect(index)}
                className={cn(
                  "relative aspect-square rounded-md overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  selectedIndices.includes(index) && "ring-2 ring-destructive ring-offset-2 ring-offset-background"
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
              </button>
            ))}
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>Cancel</Button>
          <Button
            variant="destructive"
            onClick={handleRemove}
            disabled={selectedIndices.length === 0}
          >
            Remove ({selectedIndices.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

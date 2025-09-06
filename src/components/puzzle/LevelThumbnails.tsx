
"use client";

import React from "react";
import Image from "next/image";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

interface LevelThumbnailsProps {
  levels: string[];
  currentLevelIndex: number;
  onLevelSelect: (index: number) => void;
  onLevelRemove: (index: number) => void;
}

export default function LevelThumbnails({
  levels,
  currentLevelIndex,
  onLevelSelect,
  onLevelRemove,
}: LevelThumbnailsProps) {
  return (
    <div className="w-full bg-card p-2 rounded-lg">
      <ScrollArea className="w-full whitespace-nowrap rounded-md">
        <div className="flex w-max space-x-4 p-2">
          {levels.map((src, index) => (
            <div key={index} className="relative group/thumbnail">
              <button
                onClick={() => onLevelSelect(index)}
                className={cn(
                  "flex-shrink-0 rounded-md overflow-hidden transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  "h-20 w-20 relative",
                  currentLevelIndex === index
                    ? "ring-2 ring-accent ring-offset-2 ring-offset-background"
                    : "opacity-60 hover:opacity-100"
                )}
              >
                <Image
                  src={src}
                  alt={`Level ${index + 1}`}
                  fill
                  sizes="80px"
                  className="object-cover"
                  data-ai-hint="puzzle thumbnail"
                />
                 {levels.length > 1 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover/thumbnail:opacity-100 transition-opacity">
                      <Button
                        variant="destructive"
                        size="icon"
                        className="h-8 w-8 z-10 rounded-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          onLevelRemove(index);
                        }}
                      >
                        <X className="h-4 w-4" />
                        <span className="sr-only">Remove level</span>
                      </Button>
                  </div>
                 )}
              </button>
            </div>
          ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

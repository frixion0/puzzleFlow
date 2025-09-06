"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "../ui/scroll-area";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { Skeleton } from "../ui/skeleton";

interface AddImagesDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  images: string[];
  onConfirm: () => void;
  isProcessing: boolean;
  processedCount: number;
}

export default function AddImagesDialog({
  isOpen,
  onOpenChange,
  images,
  onConfirm,
  isProcessing,
  processedCount
}: AddImagesDialogProps) {
  
  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };
  
  const handleCancel = () => {
    onOpenChange(false);
  }

  const description = isProcessing 
    ? `Extracting images... (${processedCount} found so far)` 
    : `Found ${images.length} image(s). Would you like to add them?`;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isProcessing ? 'Processing ZIP File' : 'Images Found'}
          </DialogTitle>
          <DialogDescription>
            {description}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-96 w-full rounded-md border">
            <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {images.map((src, index) => (
                    <div key={index} className="relative aspect-square rounded-md overflow-hidden">
                        <Image src={src} alt={`Extracted image ${index + 1}`} fill sizes="150px" className="object-cover" />
                    </div>
                ))}
                {isProcessing && (
                    Array.from({length: 4}).map((_, i) => (
                        <Skeleton key={`skel-${i}`} className="aspect-square rounded-md" />
                    ))
                )}
            </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>Cancel</Button>
          <Button onClick={handleConfirm} disabled={isProcessing && images.length === 0}>
            {isProcessing ? <Loader2 className="animate-spin" /> : `Add to Levels (${images.length})`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

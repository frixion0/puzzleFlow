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

interface AddImagesDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  images: string[];
  onConfirm: () => void;
}

export default function AddImagesDialog({
  isOpen,
  onOpenChange,
  images,
  onConfirm,
}: AddImagesDialogProps) {
  
  const handleConfirm = () => {
    onConfirm();
    onOpenChange(false);
  };
  
  const handleCancel = () => {
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Images Found</DialogTitle>
          <DialogDescription>
            We found {images.length} image(s) in the ZIP file. Would you like to add them to your puzzle levels?
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>Cancel</Button>
          <Button onClick={handleConfirm}>
            Add to Levels ({images.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

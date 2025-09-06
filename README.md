# PuzzleFlow

This is a Next.js application for a sliding puzzle game called PuzzleFlow.

## Features

- **Image Upload**: Users can upload a single image (JPEG, PNG, WEBP) or a ZIP file containing multiple images.
- **Puzzle Generation**: The uploaded image is sliced into a grid to create a sliding puzzle.
- **Difficulty Levels**: Users can choose between 3x3, 4x4, and 5x5 grid sizes.
- **Gameplay**: Drag and drop (or click) tiles to solve the puzzle.
- **Timer and Move Counter**: Tracks the user's performance.
- **Local Storage**: The current game state and uploaded images are saved in the browser's local storage.
- **AI-Powered Unzipping**: A Genkit flow is used to unzip uploaded ZIP files on the server.

## Getting Started

To get started, run the development server:

```bash
npm run dev
```

Then open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

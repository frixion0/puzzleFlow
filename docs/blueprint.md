# **App Name**: PuzzleFlow

## Core Features:

- Image Upload: Allow users to upload an image or a zip file containing multiple images to be used as puzzle levels.
- Image Unzipping: Unzip and retrieve images if the user uploads a zip file, treating each image as a different level. The LLM tool reasons whether or not unzipping should be implemented.
- Puzzle Generation: Automatically generate a sliding puzzle from the uploaded image.
- Puzzle Gameplay: Enable users to play the generated sliding puzzle with intuitive drag-and-drop or tap-to-move functionality.
- Difficulty Levels: Offer multiple difficulty levels by changing the grid size (e.g., 3x3, 4x4, 5x5) of the puzzle.
- Local Storage: Store the user's game progress and custom levels in the browser's local storage.
- Completion Timer: Implement a timer to track the time taken to solve each puzzle.

## Style Guidelines:

- Primary color: Dark, saturated indigo (#4B0082) for a mysterious and engaging feel.
- Background color: Very dark desaturated indigo (#261A33) for contrast.
- Accent color: Vibrant purple (#A020F0) to highlight interactive elements and completion status.
- Body and headline font: 'Space Grotesk' sans-serif for a modern and clean look; suitable for both titles and in-game text.
- Use simple, outline-style icons for game controls (upload, shuffle, reset, etc.) to keep the focus on the image.
- A clean, centered layout to focus the user's attention on the puzzle and its elements. Simple.
- Smooth tile movement and subtle transitions to enhance the user experience without being distracting.
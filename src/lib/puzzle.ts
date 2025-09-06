export interface Tile {
  value: number; // The correct value for this position (0 to n-1)
  index: number; // The current position in the grid
}

export const PUZZLE_DIMENSIONS: { [key: number]: { board: number; tile: number; gap: number } } = {
  3: { board: 320, tile: 100, gap: 5 },
  4: { board: 420, tile: 100, gap: 4 },
  5: { board: 520, tile: 100, gap: 3 },
};

// Fischer-Yates shuffle
function shuffleArray<T>(array: T[]): T[] {
  let currentIndex = array.length, randomIndex;
  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
  return array;
}

function getInversionCount(tiles: Tile[]): number {
  let inversions = 0;
  const emptyValue = tiles.length - 1;
  const tileValues = tiles.map(t => t.value).filter(v => v !== emptyValue);

  for (let i = 0; i < tileValues.length - 1; i++) {
    for (let j = i + 1; j < tileValues.length; j++) {
      if (tileValues[i] > tileValues[j]) {
        inversions++;
      }
    }
  }
  return inversions;
}

function isSolvable(tiles: Tile[], gridSize: number): boolean {
  const inversionCount = getInversionCount(tiles);
  const emptyTile = tiles.find(t => t.value === tiles.length - 1);
  if (!emptyTile) return false;

  const emptyTileRowFromBottom = gridSize - Math.floor(tiles.indexOf(emptyTile) / gridSize);

  if (gridSize % 2 !== 0) { // Odd grid
    return inversionCount % 2 === 0;
  } else { // Even grid
    if (emptyTileRowFromBottom % 2 === 0) {
      return inversionCount % 2 !== 0;
    } else {
      return inversionCount % 2 === 0;
    }
  }
}

export function shuffle(tiles: Tile[], gridSize: number): Tile[] {
  let shuffledTiles;
  do {
    shuffledTiles = shuffleArray([...tiles]);
  } while (!isSolvable(shuffledTiles, gridSize));
  return shuffledTiles;
}

export function isSolved(tiles: Tile[]): boolean {
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i].value !== i) {
      return false;
    }
  }
  return true;
}

export function getMovableTiles(tiles: Tile[], gridSize: number): Tile[] {
    const emptyTileIndex = tiles.findIndex(t => t.value === gridSize * gridSize - 1);
    if (emptyTileIndex === -1) return [];

    const movable = [];
    const x = emptyTileIndex % gridSize;
    const y = Math.floor(emptyTileIndex / gridSize);

    // Up
    if (y > 0) movable.push(tiles[emptyTileIndex - gridSize]);
    // Down
    if (y < gridSize - 1) movable.push(tiles[emptyTileIndex + gridSize]);
    // Left
    if (x > 0) movable.push(tiles[emptyTileIndex - 1]);
    // Right
    if (x < gridSize - 1) movable.push(tiles[emptyTileIndex + 1]);
    
    return movable;
}

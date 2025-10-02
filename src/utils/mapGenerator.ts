import { TileType } from '../store/gameStore';

interface Tile {
  type: TileType;
  buildable: boolean;
}

interface MapData {
  tiles: Tile[][];
  width: number;
  height: number;
}

/**
 * Generates a random map for the game
 * @param width Width of the map in tiles
 * @param height Height of the map in tiles
 * @returns Map data with tiles and dimensions
 */
export function generateMap(width: number, height: number): MapData {
  const tiles: Tile[][] = [];
  
  // Initialize map with grass
  for (let y = 0; y < height; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < width; x++) {
      row.push({
        type: 'grass',
        buildable: true
      });
    }
    tiles.push(row);
  }
  
  // Add water
  addFeature(tiles, 'water', 0.1, 0.2, 3);
  
  // Add ore deposits
  addFeature(tiles, 'ore', 0.05, 0.5, 2);
  
  // Add rocks
  addFeature(tiles, 'rock', 0.08, 0.15, 2);
  
  // Add dirt patches
  addFeature(tiles, 'dirt', 0.15, 0.3, 4);
  
  return {
    tiles,
    width,
    height
  };
}

/**
 * Adds a terrain feature to the map
 * @param tiles The map tiles to modify
 * @param type The type of terrain to add
 * @param minCoverage Minimum percentage of the map to cover (0-1)
 * @param maxCoverage Maximum percentage of the map to cover (0-1)
 * @param clusterSize Size of clusters to create
 */
function addFeature(
  tiles: Tile[][], 
  type: TileType, 
  minCoverage: number, 
  maxCoverage: number,
  clusterSize: number
): void {
  const height = tiles.length;
  const width = tiles[0].length;
  
  const totalTiles = width * height;
  const targetCoverage = Math.random() * (maxCoverage - minCoverage) + minCoverage;
  const targetTiles = Math.floor(totalTiles * targetCoverage);
  
  let currentTiles = 0;
  
  while (currentTiles < targetTiles) {
    // Select a random starting point
    const startX = Math.floor(Math.random() * width);
    const startY = Math.floor(Math.random() * height);
    
    // Generate a cluster
    const clusterSize = Math.floor(Math.random() * 5) + 3; // Cluster of 3-7 tiles
    for (let dy = -clusterSize; dy <= clusterSize; dy++) {
      for (let dx = -clusterSize; dx <= clusterSize; dx++) {
        const distance = Math.sqrt(dx * dx + dy * dy);
        const x = startX + dx;
        const y = startY + dy;
        
        // Check if within bounds and within cluster radius
        if (
          x >= 0 && x < width && 
          y >= 0 && y < height && 
          distance <= clusterSize &&
          Math.random() < (1 - distance / clusterSize) // Higher chance closer to center
        ) {
          if (tiles[y][x].type !== type) {
            tiles[y][x].type = type;
            tiles[y][x].buildable = type !== 'water' && type !== 'rock';
            currentTiles++;
            
            if (currentTiles >= targetTiles) {
              return;
            }
          }
        }
      }
    }
  }
}
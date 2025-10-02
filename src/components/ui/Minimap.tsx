import React, { useRef, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';

const Minimap: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const {
    map,
    units,
    buildings,
    fog,
    setViewport,
    viewport // 添加 viewport
  } = useGameStore();

  // Render minimap
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const mapWidth = map.tiles[0].length;
    const mapHeight = map.tiles.length;

    const tileSize = Math.min(
      canvas.width / mapWidth,
      canvas.height / mapHeight
    );

    // Draw tiles
    for (let y = 0; y < mapHeight; y++) {
      for (let x = 0; x < mapWidth; x++) {
        const tile = map.tiles[y][x];

        // Skip if in fog of war
        if (fog[y][x] === 0) {
          ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        } else {
          // Set color based on tile type
          switch (tile.type) {
            case 'grass':
              ctx.fillStyle = '#4ade80';
              break;
            case 'dirt':
              ctx.fillStyle = '#a16207';
              break;
            case 'water':
              ctx.fillStyle = '#0ea5e9';
              break;
            case 'ore':
              ctx.fillStyle = '#d4d4d8';
              break;
            case 'rock':
              ctx.fillStyle = '#64748b';
              break;
            default:
              ctx.fillStyle = '#4ade80';
          }

          // Semi-transparent for partially revealed fog
          if (fog[y][x] === 1) {
            ctx.globalAlpha = 0.5;
          } else {
            ctx.globalAlpha = 1;
          }
        }

        ctx.fillRect(
          x * tileSize,
          y * tileSize,
          tileSize,
          tileSize
        );

        ctx.globalAlpha = 1;
      }
    }

    // Draw buildings
    buildings.forEach(building => {
      const gridX = Math.floor(building.position.x / 64);
      const gridY = Math.floor(building.position.y / 64);

      // Skip if in fog of war
      if (fog[gridY]?.[gridX] === 0) return;

      // Draw building at grid position
      ctx.fillStyle = building.faction === 'player' ? '#3b82f6' : '#ef4444';

      const buildingWidth = building.size.width;
      const buildingHeight = building.size.height;

      ctx.fillRect(
        gridX * tileSize,
        gridY * tileSize,
        buildingWidth * tileSize,
        buildingHeight * tileSize
      );
    });

    // Draw units
    units.forEach(unit => {
      const gridX = Math.floor(unit.position.x / 64);
      const gridY = Math.floor(unit.position.y / 64);

      // Skip if in fog of war
      if (fog[gridY]?.[gridX] === 0) return;

      // Draw unit at grid position
      ctx.fillStyle = unit.faction === 'player' ? '#3b82f6' : '#ef4444';
      ctx.beginPath();
      ctx.arc(
        (gridX + 0.5) * tileSize,
        (gridY + 0.5) * tileSize,
        tileSize / 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    });

    // 计算视口在小地图上的位置和大小
    const viewportWidth = window.innerWidth / 64; // 64 是一个格子的大小
    const viewportHeight = window.innerHeight / 64;

    // 计算视口中心点在世界坐标系中的位置
    const centerX = viewport.x + window.innerWidth / 2;
    const centerY = viewport.y + window.innerHeight / 2;

    // 转换为小地图坐标
    const vpX = (centerX / 64) * tileSize - (viewportWidth * tileSize) / 2;
    const vpY = (centerY / 64) * tileSize - (viewportHeight * tileSize) / 2;

    // 缩小视口矩形的大小
    const viewportScale = 0.8; // 缩小到原来的80%
    const scaledWidth = viewportWidth * tileSize * viewportScale;
    const scaledHeight = viewportHeight * tileSize * viewportScale;

    // 绘制视口矩形
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      vpX + (viewportWidth * tileSize - scaledWidth) / 2,
      vpY + (viewportHeight * tileSize - scaledHeight) / 2,
      scaledWidth,
      scaledHeight
    );

    // 添加发光效果
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(
      vpX + (viewportWidth * tileSize - scaledWidth) / 2 - 1,
      vpY + (viewportHeight * tileSize - scaledHeight) / 2 - 1,
      scaledWidth + 2,
      scaledHeight + 2
    );

  }, [map, units, buildings, fog, viewport]); // 添加 viewport 依赖

  const handleMinimapClick = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const mapWidth = map.tiles[0].length;
    const mapHeight = map.tiles.length;

    const tileSize = Math.min(
      canvas.width / mapWidth,
      canvas.height / mapHeight
    );

    // 计算点击位置对应的世界坐标
    const worldX = Math.floor(x / tileSize) * 64;
    const worldY = Math.floor(y / tileSize) * 64;

    // 更新视口位置，确保点击位置在屏幕中心
    setViewport({
      x: worldX + 32 - window.innerWidth / 2,
      y: worldY + 32 - window.innerHeight / 2
    });
  };

  return (
    <div className="absolute bottom-4 right-4 bg-gray-900/90 border border-red-600 rounded-md p-1 shadow-lg">
      <canvas
        ref={canvasRef}
        width={150}
        height={150}
        className="cursor-pointer"
        onClick={handleMinimapClick}
      />
    </div>
  );
};

export default Minimap;
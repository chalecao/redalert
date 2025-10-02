import React, { useRef, useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import Tile from './game/Tile';
import Unit from './game/Unit';
import Building from './game/Building';
import SelectionBox from './game/SelectionBox';
import Projectile from './game/Projectile';

const GameBoard: React.FC = () => {
  const {
    map,
    units,
    buildings,
    selectedUnits,
    selectUnits,
    moveSelectedUnits,
    selection,
    startSelection,
    updateSelection,
    endSelection,
    fog,
    revealFog,
    projectiles,
    viewport,
    setViewport,
    addBuilding,
    addUnit
  } = useGameStore();

  const boardRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  // Convert screen coordinates to world coordinates (top-down view)
  const screenToWorld = (screenX: number, screenY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    const worldX = (screenX - rect.width / 2 + viewport.x) / zoom;
    const worldY = (screenY - rect.height / 2 + viewport.y) / zoom;

    return { x: worldX, y: worldY };
  };

  // Convert world coordinates to screen coordinates
  const worldToScreen = (worldX: number, worldY: number) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    const screenX = worldX * zoom + rect.width / 2 + viewport.x;
    const screenY = worldY * zoom + rect.height / 2 + viewport.y;

    return { x: screenX, y: screenY };
  };

  // Handle mouse selection
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 1) { // Middle mouse button for camera panning
      setIsDragging(true);
      setLastMousePos({ x: e.clientX, y: e.clientY });
      e.preventDefault();
      return;
    }

    if (e.button !== 0) return; // Only left mouse button for selection

    if (!boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    startSelection({ x, y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const deltaX = e.clientX - lastMousePos.x;
      const deltaY = e.clientY - lastMousePos.y;

      setViewport({
        x: viewport.x - deltaX,
        y: viewport.y - deltaY
      });

      setLastMousePos({ x: e.clientX, y: e.clientY });
      return;
    }

    if (!selection.isSelecting || !boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    updateSelection({ x, y });
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (isDragging) {
      setIsDragging(false);
      return;
    }

    if (e.button !== 0 || !selection.isSelecting) return;

    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return;

    // 获取选择框的边界（屏幕坐标）
    const minX = Math.min(selection.startX, selection.currentX);
    const maxX = Math.max(selection.startX, selection.currentX);
    const minY = Math.min(selection.startY, selection.currentY);
    const maxY = Math.max(selection.startY, selection.currentY);

    // 检查是否为点击（小区域）
    const isClick = Math.abs(maxX - minX) < 5 && Math.abs(maxY - minY) < 5;

    let selectedUnitIds: string[] = [];

    if (isClick) {
      // 单击选择 - 找到最近的单位
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const clickWorld = screenToWorld(clickX, clickY);

      let closestUnit: string | null = null;
      let closestDistance = Infinity;

      units.forEach(unit => {
        if (unit.faction !== 'player') return;

        // 计算点击位置到单位中心的距离
        const dx = unit.position.x - clickWorld.x;
        const dy = unit.position.y - clickWorld.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // 如果在单位选择范围内（32像素）且是最近的
        if (distance < 32 && distance < closestDistance) {
          closestDistance = distance;
          closestUnit = unit.id;
        }
      });

      if (closestUnit) {
        selectedUnitIds = [closestUnit];
      }
    } else {
      // 框选 - 找到选择框内的所有单位
      const topLeft = screenToWorld(minX, minY);
      const bottomRight = screenToWorld(maxX, maxY);

      selectedUnitIds = units
        .filter(unit => {
          if (unit.faction !== 'player') return false;

          // 检查单位是否在选择框内
          return unit.position.x >= Math.min(topLeft.x, bottomRight.x) &&
            unit.position.x <= Math.max(topLeft.x, bottomRight.x) &&
            unit.position.y >= Math.min(topLeft.y, bottomRight.y) &&
            unit.position.y <= Math.max(topLeft.y, bottomRight.y);
        })
        .map(unit => unit.id);
    }

    // 更新选中的单位
    selectUnits(selectedUnitIds);
    endSelection();
  };

  // Handle right-click for unit movement
  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();

    if (selectedUnits.length === 0 || !boardRef.current) return;

    const rect = boardRef.current.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;

    const worldPos = screenToWorld(screenX, screenY);

    moveSelectedUnits(worldPos);

    // Reveal fog of war around target location
    revealFog({
      x: Math.floor(worldPos.x / 64),
      y: Math.floor(worldPos.y / 64),
      radius: 3
    });
  };

  // Handle keyboard controls for camera
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const speed = 32;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          setViewport({ ...viewport, y: viewport.y - speed });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          setViewport(({ ...viewport, y: viewport.y + speed }));
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          setViewport(({ ...viewport, x: viewport.x - speed }));
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          setViewport(({ ...viewport, x: viewport.x + speed }));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewport, setViewport]);

  // Prevent context menu on middle mouse
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      if (e.button === 1) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    return () => document.removeEventListener('contextmenu', handleContextMenu);
  }, []);

  useEffect(() => {
    // Initial fog of war visibility for player units and buildings
    units.forEach(unit => {
      if (unit.faction === 'player') {
        revealFog({
          x: Math.floor(unit.position.x / 64),
          y: Math.floor(unit.position.y / 64),
          radius: unit.visionRadius || 4
        });
      }
    });

    buildings.forEach(building => {
      if (building.faction === 'player') {
        revealFog({
          x: Math.floor(building.position.x / 64),
          y: Math.floor(building.position.y / 64),
          radius: building.visionRadius || 5
        });
      }
    });
  }, [units, buildings, revealFog]);

  // Handle zooming
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    // Adjust zoom factor - smaller value for smoother zoom
    const zoomFactor = 0.1;
    const delta = e.deltaY < 0 ? 1 + zoomFactor : 1 - zoomFactor;

    // Limit zoom range between 0.5 and 2
    const newZoom = Math.min(Math.max(zoom * delta, 0.5), 1);
    setZoom(newZoom);
  };

  // Add after other const declarations at the top
  const ENEMY_BUILD_INTERVAL = 10000; // 10 seconds
  const ENEMY_UNIT_COSTS = {
    soldier: 100,
    tank: 300
  };

  // Add before the return statement
  // Enemy AI logic
  // useEffect(() => {
  //   const enemyAI = () => {
  //     const enemyBuildings = buildings.filter(b => b.faction === 'enemy');
  //     const enemyUnits = units.filter(u => u.faction === 'enemy');

  //     // Check if we need more buildings
  //     if (enemyBuildings.length < 3) {
  //       // Find a suitable location for new building
  //       const x = Math.floor(Math.random() * map.tiles[0].length) * 64;
  //       const y = Math.floor(Math.random() * map.tiles.length) * 64;

  //       // Add new building (you'll need to add this action to your gameStore)
  //       addBuilding({
  //         id: `enemy-building-${Date.now()}`,
  //         type: 'barracks',
  //         faction: 'enemy',
  //         position: { x, y },
  //         health: 1000,
  //         maxHealth: 1000,
  //         constructionProgress: 100,
  //       });
  //     }

  //     // Produce units from each building
  //     enemyBuildings.forEach(building => {
  //       if (enemyUnits.length < 20) { // Cap maximum enemy units
  //         const unitType = Math.random() > 0.7 ? 'tank' : 'soldier';

  //         // Add new unit (you'll need to add this action to your gameStore)
  //         addUnit({
  //           id: `enemy-unit-${Date.now()}`,
  //           type: unitType,
  //           faction: 'enemy',
  //           position: {
  //             x: building.position.x + Math.random() * 64 - 32,
  //             y: building.position.y + Math.random() * 64 - 32
  //           },
  //           health: unitType === 'tank' ? 200 : 100,
  //           maxHealth: unitType === 'tank' ? 200 : 100,
  //           damage: unitType === 'tank' ? 30 : 10,
  //           attackRange: unitType === 'tank' ? 200 : 100,
  //           attackSpeed: unitType === 'tank' ? 2000 : 1000,
  //           moveSpeed: unitType === 'tank' ? 1 : 2,
  //         });
  //       }
  //     });
  //   };

  //   const interval = setInterval(enemyAI, ENEMY_BUILD_INTERVAL);
  //   return () => clearInterval(interval);
  // }, [buildings, units, map.tiles]);

  return (
    <div
      ref={boardRef}
      className="w-full h-full bg-gradient-to-br from-gray-800 via-gray-900 to-black overflow-hidden cursor-crosshair relative select-none"
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onContextMenu={handleRightClick}
      onWheel={handleWheel}
    >
      {/* Game world container - Top-down view */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translate(${-viewport.x}px, ${-viewport.y}px) scale(${zoom})`,
          transformOrigin: 'center center'
        }}
      >
        {/* Top-down world centered in viewport */}
        <div
          className="absolute"
          style={{
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div className="top-down-world">
            {/* Render map tiles */}
            {map.tiles.map((row, y) =>
              row.map((tile, x) => (
                <Tile
                  key={`${x}-${y}`}
                  type={tile.type}
                  x={x}
                  y={y}
                  isFogged={fog[y]?.[x] === 0}
                  isPartiallyFogged={fog[y]?.[x] === 1}
                />
              ))
            )}

            {/* Render buildings */}
            {buildings.map(building => (
              <Building
                key={building.id}
                building={building}
                isFogged={fog[Math.floor(building.position.y / 64)]?.[Math.floor(building.position.x / 64)] === 0}
              />
            ))}

            {/* Render units */}
            {units.map(unit => (
              <Unit
                key={unit.id}
                unit={unit}
                isSelected={selectedUnits.includes(unit.id)}
                isFogged={fog[Math.floor(unit.position.y / 64)]?.[Math.floor(unit.position.x / 64)] === 0}
              />
            ))}

            {/* Render projectiles */}
            {projectiles?.map(projectile => (
              <Projectile
                key={projectile.id}
                {...projectile}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Selection box */}
      {selection.isSelecting && (
        <SelectionBox
          startX={selection.startX}
          startY={selection.startY}
          endX={selection.currentX}
          endY={selection.currentY}
        />
      )}

      {/* Camera controls hint */}
      <div className="absolute bottom-4 left-4 bg-black/70 text-white p-2 rounded text-xs">
        <div>WASD/Arrow Keys: Move Camera</div>
        <div>Middle Mouse: Drag Camera</div>
        <div>Mouse Wheel: Zoom In/Out</div>
        <div>Left Click: Select Units</div>
        <div>Right Click: Move Units</div>
      </div>
    </div>
  );
};

export default GameBoard;
import React from 'react';

type TileType = 'grass' | 'dirt' | 'water' | 'ore' | 'rock' | 'harvestedOre';

interface TileProps {
  type: TileType;
  x: number;
  y: number;
  isFogged: boolean;
  isPartiallyFogged: boolean;
  isBeingHarvested?: boolean; // 新增：标记是否正在被采集
  onHarvested?: () => void;   // 新增：采集完成的回调
}

const TILE_SIZE = 64;

const getTileColor = (type: TileType): string => {
  switch (type) {
    case 'grass': return '#4ade80';
    case 'dirt': return '#a16207';
    case 'water': return '#0ea5e9';
    case 'ore': return '#d4d4d8';
    case 'rock': return '#64748b';
    case 'harvestedOre': return '#64748b'; // 采集后的矿石显示为岩石颜色
    default: return '#4ade80';
  }
};

const Tile: React.FC<TileProps> = ({ 
  type, 
  x, 
  y, 
  isFogged, 
  isPartiallyFogged, 
  isBeingHarvested,
  onHarvested 
}) => {
  const color = getTileColor(type);
  
  // Calculate position in top-down grid
  const posX = x * TILE_SIZE;
  const posY = y * TILE_SIZE;
  
  return (
    <div 
      style={{
        position: 'absolute',
        width: `${TILE_SIZE}px`,
        height: `${TILE_SIZE}px`,
        backgroundColor: color,
        transform: `translate(${posX}px, ${posY}px)`,
        boxShadow: 'inset 0 0 10px rgba(0, 0, 0, 0.2)',
        border: '1px solid rgba(0, 0, 0, 0.1)',
        zIndex: 1,
        transition: 'background-color 0.5s',
      }}
    >
      {/* Overlay for fog of war */}
      {(isFogged || isPartiallyFogged) && (
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            backgroundColor: 'black',
            opacity: isFogged ? 0.8 : 0.4,
          }}
        />
      )}
      
      {/* Special effects for ore tiles */}
      {type === 'ore' && !isFogged && (
        <div 
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: '60%',
            height: '60%',
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(circle, rgba(250,204,21,0.6) 0%, rgba(212,212,216,0) 70%)',
            animation: 'pulse 2s infinite',
          }}
        />
      )}
      
      {/* 采集动画效果 */}
      {isBeingHarvested && type === 'ore' && (
        <div 
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(255, 215, 0, 0.3)',
            animation: 'harvest-pulse 1s infinite',
          }}
        />
      )}
      
      {/* Grid lines for better visibility */}
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};

export default Tile;
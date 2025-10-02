import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';

interface UnitProps {
  unit: {
    id: string;
    type: string;
    faction: string;
    position: { x: number; y: number };
    health: number;
    maxHealth: number;
    isMoving: boolean;
    target?: { x: number; y: number };
    isHarvesting?: boolean;
    harvestProgress?: number;
    inventory?: {
      ore: number;
      maxOre: number;
    };
  };
  isSelected: boolean;
  isFogged: boolean;
}

const UNIT_SIZE = 32;

const getUnitColor = (faction: string): string => {
  switch (faction) {
    case 'player': return '#3b82f6'; // Blue
    case 'enemy': return '#ef4444';  // Red
    case 'neutral': return '#a3a3a3'; // Gray
    default: return '#3b82f6';
  }
};

const Unit: React.FC<UnitProps> = ({ unit, isSelected, isFogged }) => {
  const { updateUnitPosition, updateHarvester, updateCombat } = useGameStore();
  const animationRef = useRef<number | null>(null);

  const unitColor = getUnitColor(unit.faction);

  // Animation for unit movement
  useEffect(() => {
    if (!unit.isMoving || !unit.target) return;

    const targetX = unit.target.x;
    const targetY = unit.target.y;
    let lastTimestamp = 0;

    const animate = (timestamp: number) => {
      if (!lastTimestamp) lastTimestamp = timestamp;
      const deltaTime = timestamp - lastTimestamp;
      lastTimestamp = timestamp;

      // Calculate direction and distance to move
      const dx = targetX - unit.position.x;
      const dy = targetY - unit.position.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // If we're close enough to the target, stop moving
      if (distance < 5) {
        updateUnitPosition(unit.id, targetX, targetY, false);
        return;
      }

      // Calculate movement this frame (speed of 100 pixels per second)
      const speed = 100;
      const moveDistance = speed * (deltaTime / 1000);
      const moveRatio = moveDistance / distance;

      // Update position
      const newX = unit.position.x + dx * moveRatio;
      const newY = unit.position.y + dy * moveRatio;

      updateUnitPosition(unit.id, newX, newY, true);

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [unit.isMoving, unit.target, unit.position.x, unit.position.y, unit.id, updateUnitPosition]);

  // Add new effect for harvester updates
  useEffect(() => {
    if (unit.type !== 'harvester') return;

    const harvestInterval = setInterval(() => {
      // if (unit.isHarvesting
      //    ||  (unit.inventory?.ore || 0) < (unit.inventory?.maxOre || 10)
      // ) {
      updateHarvester(unit.id);
      // }
    }, 300); // Update every 100ms

    return () => clearInterval(harvestInterval);
  }, [unit.id, unit.type, unit.isHarvesting, unit.inventory?.ore, unit.inventory?.maxOre]);

  // Add combat update loop for combat units
  useEffect(() => {
    if (unit.type !== 'tank' && unit.type !== 'soldier') return;

    const combatInterval = setInterval(() => {
      updateCombat(unit.id);
    }, 100); // Check for enemies every 100ms

    return () => clearInterval(combatInterval);
  }, [unit.id, unit.type]);

  if (isFogged) return null;

  return (
    <div
      style={{
        position: 'absolute',
        width: `${UNIT_SIZE}px`,
        height: `${UNIT_SIZE}px`,
        backgroundColor: unitColor,
        transform: `translate(${unit.position.x - UNIT_SIZE / 2}px, ${unit.position.y - UNIT_SIZE / 2}px)`,
        borderRadius: '50%',
        zIndex: 1000 + Math.floor(unit.position.y),
        boxShadow: isSelected
          ? `0 0 0 3px white, 0 0 0 6px ${unitColor}, 0 0 15px rgba(59, 130, 246, 0.8)`
          : '0 2px 4px rgba(0, 0, 0, 0.3)',
        transition: 'box-shadow 0.2s ease',
        border: '2px solid rgba(255, 255, 255, 0.3)',
        cursor: 'pointer',
      }}
    >
      {/* Health bar */}
      <div
        style={{
          position: 'absolute',
          bottom: '-10px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '36px',
          height: '4px',
          backgroundColor: '#1f2937',
          borderRadius: '2px',
          border: '1px solid rgba(255, 255, 255, 0.2)',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${(unit.health / unit.maxHealth) * 100}%`,
            backgroundColor: unit.health > unit.maxHealth * 0.5 ? '#22c55e' : '#ef4444',
            borderRadius: '1px',
            transition: 'width 0.3s ease, background-color 0.3s ease',
          }}
        />
      </div>

      {/* Unit type indicator */}
      <div
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '14px',
          fontWeight: 'bold',
          color: unit.type === 'soldier' ? 'yellow' : 'white',
          textShadow: '1px 1px 2px rgba(0, 0, 0, 0.8)',
        }}
      >
        {unit.type.charAt(0).toUpperCase()}
      </div>

      {/* Selection indicator */}
      {isSelected && (
        <div
          style={{
            position: 'absolute',
            top: '-6px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '6px',
            height: '6px',
            backgroundColor: '#22c55e',
            borderRadius: '50%',
            animation: 'pulse 1s infinite',
          }}
        />
      )}

      {/* Movement animation */}
      {unit.isMoving && (
        <div
          style={{
            position: 'absolute',
            bottom: '-16px',
            left: '50%',
            transform: 'translateX(-50%)',
            fontSize: '12px',
            color: '#22c55e',
            fontWeight: 'bold',
            animation: 'bounce 0.5s infinite alternate',
          }}
        >
          •••
        </div>
      )}

      {/* Harvesting progress and inventory */}
      {unit.type === 'harvester' && unit.isHarvesting && (
        <>
          {/* Harvesting progress bar */}
          <div
            style={{
              position: 'absolute',
              top: '-16px',
              left: '50%',
              transform: 'translateX(-50%)',
              width: '36px',
              height: '4px',
              backgroundColor: '#1f2937',
              borderRadius: '2px',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${(unit.harvestProgress || 0) * 100}%`,
                backgroundColor: '#fbbf24',
                borderRadius: '1px',
                transition: 'width 0.1s linear',
              }}
            />
          </div>

          {/* Inventory indicator */}
          <div
            style={{
              position: 'absolute',
              bottom: '-20px',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: '10px',
              color: '#fbbf24',
              fontWeight: 'bold',
              textShadow: '1px 1px 1px rgba(0, 0, 0, 0.5)',
            }}
          >
            {unit.inventory?.ore || 0}/{unit.inventory?.maxOre || 10}
          </div>
        </>
      )}

      {/* Harvesting animation */}
      {unit.isHarvesting && (
        <div
          style={{
            position: 'absolute',
            top: '-8px',
            left: '50%',
            transform: 'translateX(-50%)',
            color: '#fbbf24',
            fontSize: '16px',
            animation: 'harvest 1s infinite',
          }}
        >
          ⚒️
        </div>
      )}
    </div>
  );
};

export default Unit;
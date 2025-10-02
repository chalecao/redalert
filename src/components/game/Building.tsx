import React from 'react';

interface BuildingProps {
  building: {
    id: string;
    type: string;
    faction: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    health: number;
    maxHealth: number;
    constructionProgress?: number;
  };
  isFogged: boolean;
}

const getBuildingColor = (faction: string, type: string): string => {
  if (faction === 'player') {
    switch (type) {
      case 'commandCenter': return '#1e40af';
      case 'barracks': return '#1d4ed8';
      case 'factory': return '#2563eb';
      case 'powerPlant': return '#3b82f6';
      default: return '#3b82f6';
    }
  } else {
    switch (type) {
      case 'commandCenter': return '#b91c1c';
      case 'barracks': return '#dc2626';
      case 'factory': return '#ef4444';
      case 'powerPlant': return '#f87171';
      default: return '#ef4444';
    }
  }
};

const Building: React.FC<BuildingProps> = ({ building, isFogged }) => {
  if (isFogged) return null;
  
  const buildingColor = getBuildingColor(building.faction, building.type);
  
  // Size in pixels (buildings take multiple tiles)
  const width = building?.size?.width * 64;
  const height = building?.size?.height * 64;

  return (
    <div 
      style={{
        position: 'absolute',
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: buildingColor,
        transform: `translate(${building.position.x}px, ${building.position.y}px)`,
        zIndex: 500 + Math.floor(building.position.y),
        boxShadow: 'inset 0 0 15px rgba(0, 0, 0, 0.3)',
        border: '2px solid rgba(255, 255, 255, 0.2)',
        borderRadius: '4px',
      }}
    >
      {/* Building label */}
      <div 
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          color: 'white',
          fontWeight: 'bold',
          fontSize: '14px',
          textShadow: '1px 1px 2px rgba(0, 0, 0, 0.7)',
          pointerEvents: 'none',
          textAlign: 'center',
        }}
      >
        {building.type.replace(/([A-Z])/g, ' $1').trim()}
      </div>
      
      {/* Health bar */}
      <div 
        style={{
          position: 'absolute',
          bottom: '5px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '80%',
          height: '6px',
          backgroundColor: '#334155',
          borderRadius: '3px',
        }}
      >
        <div 
          style={{
            height: '100%',
            width: `${(building.health / building.maxHealth) * 100}%`,
            backgroundColor: building.health > building.maxHealth * 0.5 ? '#22c55e' : '#ef4444',
            borderRadius: '3px',
            transition: 'width 0.3s ease, background-color 0.3s ease',
          }}
        />
      </div>
      
      {/* Construction progress overlay */}
      {building.constructionProgress !== undefined && building.constructionProgress < 100 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'repeating-linear-gradient(45deg, rgba(0,0,0,0.1), rgba(0,0,0,0.1) 10px, rgba(0,0,0,0.2) 10px, rgba(0,0,0,0.2) 20px)',
            borderRadius: '4px',
            animation: 'constructionProgress 2s linear infinite',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '16px',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              padding: '2px 6px',
              borderRadius: '4px',
            }}
          >
            {Math.floor(building.constructionProgress)}%
          </div>
        </div>
      )}
    </div>
  );
};

export default Building;
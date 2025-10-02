import React, { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { Sword, Building as Buildings, Truck, Construction, Cog, X } from 'lucide-react';

type TabType = 'units' | 'buildings' | 'special' | 'options';

const ControlPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('units');
  const { 
    selectedUnits, 
    resources, 
    buildUnit, 
    buildBuilding,
    canAfford
  } = useGameStore();
  
  const handleBuildUnit = (unitType: string, cost: number) => {
    if (canAfford(cost)) {
      buildUnit(unitType);
    }
  };
  
  const handleBuildBuilding = (buildingType: string, cost: number) => {
    if (canAfford(cost)) {
      buildBuilding(buildingType);
    }
  };
  
  const UnitTab = () => (
    <div className="grid grid-cols-5 gap-3">
      <button 
        className={`command-button flex flex-col items-center ${!canAfford(100) ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => handleBuildUnit('soldier', 100)}
        disabled={!canAfford(100)}
      >
        <Sword className="h-5 w-5 mb-1" />
        <span className="text-xs">Soldier</span>
        <span className="text-xs text-amber-400">$100</span>
      </button>
      
      <button 
        className={`command-button flex flex-col items-center ${!canAfford(300) ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => handleBuildUnit('tank', 300)}
        disabled={!canAfford(300)}
      >
        <Truck className="h-5 w-5 mb-1" />
        <span className="text-xs">Tank</span>
        <span className="text-xs text-amber-400">$300</span>
      </button>
      
      <button 
        className={`command-button flex flex-col items-center ${!canAfford(200) ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => handleBuildUnit('harvester', 200)}
        disabled={!canAfford(200)}
      >
        <Construction className="h-5 w-5 mb-1" />
        <span className="text-xs">Harvester</span>
        <span className="text-xs text-amber-400">$200</span>
      </button>
      
      <button className="command-button flex flex-col items-center opacity-50 cursor-not-allowed">
        <Cog className="h-5 w-5 mb-1" />
        <span className="text-xs">Engineer</span>
        <span className="text-xs text-amber-400">$150</span>
      </button>
      
      <button className="command-button flex flex-col items-center opacity-50 cursor-not-allowed">
        <X className="h-5 w-5 mb-1" />
        <span className="text-xs">Cancel</span>
      </button>
    </div>
  );
  
  const BuildingsTab = () => (
    <div className="grid grid-cols-5 gap-3">
      <button 
        className={`command-button flex flex-col items-center ${!canAfford(200) ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => handleBuildBuilding('powerPlant', 200)}
        disabled={!canAfford(200)}
      >
        <Cog className="h-5 w-5 mb-1" />
        <span className="text-xs">Power Plant</span>
        <span className="text-xs text-amber-400">$200</span>
      </button>
      
      <button 
        className={`command-button flex flex-col items-center ${!canAfford(300) ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => handleBuildBuilding('barracks', 300)}
        disabled={!canAfford(300)}
      >
        <Sword className="h-5 w-5 mb-1" />
        <span className="text-xs">Barracks</span>
        <span className="text-xs text-amber-400">$300</span>
      </button>
      
      <button 
        className={`command-button flex flex-col items-center ${!canAfford(500) ? 'opacity-50 cursor-not-allowed' : ''}`}
        onClick={() => handleBuildBuilding('factory', 500)}
        disabled={!canAfford(500)}
      >
        <Truck className="h-5 w-5 mb-1" />
        <span className="text-xs">Factory</span>
        <span className="text-xs text-amber-400">$500</span>
      </button>
      
      <button 
        className={`command-button flex flex-col items-center opacity-50 cursor-not-allowed`}
      >
        <Buildings className="h-5 w-5 mb-1" />
        <span className="text-xs">Refinery</span>
        <span className="text-xs text-amber-400">$400</span>
      </button>
      
      <button className="command-button flex flex-col items-center opacity-50 cursor-not-allowed">
        <X className="h-5 w-5 mb-1" />
        <span className="text-xs">Cancel</span>
      </button>
    </div>
  );
  
  return (
    <div className="bg-gray-900 border-t border-red-600 p-3">
      <div className="ui-panel">
        <div className="flex border-b border-gray-700 mb-3">
          <button 
            className={`px-4 py-2 font-medium text-sm ${activeTab === 'units' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-400'}`}
            onClick={() => setActiveTab('units')}
          >
            <Sword className="h-4 w-4 inline mr-1" />
            Units
          </button>
          
          <button 
            className={`px-4 py-2 font-medium text-sm ${activeTab === 'buildings' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-400'}`}
            onClick={() => setActiveTab('buildings')}
          >
            <Buildings className="h-4 w-4 inline mr-1" />
            Buildings
          </button>
          
          <button 
            className={`px-4 py-2 font-medium text-sm ${activeTab === 'special' ? 'text-red-500 border-b-2 border-red-500' : 'text-gray-400'}`}
            onClick={() => setActiveTab('special')}
          >
            <Cog className="h-4 w-4 inline mr-1" />
            Special
          </button>
        </div>
        
        {/* Tab content */}
        <div className="mb-2">
          {activeTab === 'units' && <UnitTab />}
          {activeTab === 'buildings' && <BuildingsTab />}
          {activeTab === 'special' && (
            <div className="text-center py-2">
              <p className="text-gray-400">Special abilities unlocked at Command Level 2</p>
            </div>
          )}
        </div>
        
        {/* Selection info */}
        <div className="flex justify-between text-xs text-gray-400 pt-2 border-t border-gray-700">
          <span>
            {selectedUnits.length > 0 
              ? `${selectedUnits.length} units selected` 
              : 'No selection'}
          </span>
          <span>
            Credits: <span className="text-amber-400">${resources.credits}</span> | 
            Power: <span className={resources.power >= 0 ? "text-green-400" : "text-red-400"}>
              {resources.power >= 0 ? `+${resources.power}` : resources.power}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { DollarSign, Zap } from 'lucide-react';

const ResourceDisplay: React.FC = () => {
  const { resources } = useGameStore();
  
  return (
    <div className="absolute top-4 left-4 flex flex-col gap-2">
      <div className="ui-panel flex items-center">
        <DollarSign className="h-5 w-5 text-amber-400 mr-2" />
        <span className="ui-text font-bold text-amber-300">${resources.credits}</span>
      </div>
      
      <div className="ui-panel flex items-center">
        <Zap className={`h-5 w-5 ${resources.power >= 0 ? 'text-green-400' : 'text-red-500'} mr-2`} />
        <span className={`ui-text font-bold ${resources.power >= 0 ? 'text-green-300' : 'text-red-300'}`}>
          {resources.power >= 0 ? `+${resources.power}` : resources.power}
        </span>
      </div>
    </div>
  );
};

export default ResourceDisplay;
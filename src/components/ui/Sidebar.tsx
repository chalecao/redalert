import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { 
  Award, 
  Radio, 
  Crosshair, 
  AlertTriangle,
  Compass,
  Shield
} from 'lucide-react';

const Sidebar: React.FC = () => {
  const { 
    mission, 
    playerStats,
    alerts 
  } = useGameStore();
  
  return (
    <div className="hidden md:flex flex-col w-60 bg-gray-900 border-r border-red-600 p-3 space-y-4">
      <div className="ui-panel">
        <h2 className="ui-title flex items-center">
          <Compass className="h-5 w-5 mr-2" />
          Mission Briefing
        </h2>
        <p className="ui-text mb-3">{mission.description}</p>
        
        <h3 className="text-amber-400 font-semibold text-sm mb-1">Objectives:</h3>
        <ul className="space-y-1">
          {mission.objectives.map((objective, index) => (
            <li 
              key={index} 
              className="ui-text flex items-start"
            >
              <span className="text-amber-500 mr-2">•</span>
              <span className={objective.completed ? "line-through opacity-70" : ""}>{objective.text}</span>
            </li>
          ))}
        </ul>
      </div>
      
      <div className="ui-panel">
        <h2 className="ui-title flex items-center">
          <Shield className="h-5 w-5 mr-2" />
          Combat Status
        </h2>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="ui-text">Units:</span>
            <span className="ui-text text-blue-400">{playerStats.unitCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="ui-text">Buildings:</span>
            <span className="ui-text text-blue-400">{playerStats.buildingCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="ui-text">Kills:</span>
            <span className="ui-text text-red-400">{playerStats.kills}</span>
          </div>
          <div className="flex justify-between">
            <span className="ui-text">Losses:</span>
            <span className="ui-text text-red-400">{playerStats.losses}</span>
          </div>
        </div>
      </div>
      
      <div className="ui-panel flex-1 overflow-y-auto">
        <h2 className="ui-title flex items-center">
          <Radio className="h-5 w-5 mr-2" />
          Command Feed
        </h2>
        
        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {alerts.length === 0 ? (
            <p className="ui-text italic opacity-70">No recent messages</p>
          ) : (
            alerts.map((alert, index) => (
              <div 
                key={index} 
                className={`p-2 rounded text-sm ${
                  alert.type === 'info' 
                    ? 'bg-blue-900/50 text-blue-200' 
                    : alert.type === 'warning'
                    ? 'bg-amber-900/50 text-amber-200'
                    : 'bg-red-900/50 text-red-200'
                }`}
              >
                <div className="flex items-center mb-1">
                  {alert.type === 'info' ? (
                    <Compass className="h-3 w-3 mr-1" />
                  ) : alert.type === 'warning' ? (
                    <AlertTriangle className="h-3 w-3 mr-1" />
                  ) : (
                    <Crosshair className="h-3 w-3 mr-1" />
                  )}
                  <span className="font-semibold text-xs">{alert.title}</span>
                </div>
                <p className="text-xs">{alert.message}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { Clock, Siren } from 'lucide-react';

const Header: React.FC = () => {
  const { gameTime, mission, setGameState } = useGameStore();

  // Convert game time to minutes:seconds format
  const formatGameTime = (secs: number): string => {
    const totalSeconds = secs;
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <header className="bg-gray-900 border-b border-red-600 px-4 py-2 flex justify-between items-center shadow-md">
      <div className="flex items-center">
        <div className="text-red-500 font-bold text-lg mr-6 flex items-center">
          <Siren className="h-5 w-5 mr-2" />
          C&C 2.5D
        </div>

        <div className="text-slate-200 font-medium hidden md:block">
          Mission: <span className="text-red-400">{mission.title}</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center bg-gray-800 px-3 py-1 rounded-md border border-gray-700">
          <Clock className="h-4 w-4 text-gray-400 mr-2" />
          <span className="text-gray-200 font-mono">{formatGameTime(gameTime)}</span>
        </div>

        <button
          className="command-button"
          onClick={() => setGameState('paused')}
        >
          Menu
        </button>
      </div>
    </header>
  );
};

export default Header;
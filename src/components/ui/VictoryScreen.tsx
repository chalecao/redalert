import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { Trophy, RotateCcw, Share2 } from 'lucide-react';

const VictoryScreen: React.FC = () => {
  const { setGameState, initGame, playerStats } = useGameStore();
  
  const handleRestart = () => {
    initGame();
    setGameState('playing');
  };
  
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-800 border-2 border-yellow-500 rounded-lg p-8 max-w-md w-full mx-4 text-center">
        <div className="flex justify-center mb-6">
          <Trophy className="h-16 w-16 text-yellow-500" />
        </div>
        
        <h1 className="text-4xl font-bold text-yellow-500 mb-4">
          Victory!
        </h1>
        
        <p className="text-gray-300 mb-6">
          Enemy forces have been defeated!
        </p>
        
        <div className="bg-gray-700 rounded-lg p-4 mb-6">
          <h3 className="text-lg font-semibold text-gray-300 mb-3">Battle Statistics</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-gray-400">Units Lost</div>
            <div className="text-yellow-400">{playerStats.losses}</div>
            <div className="text-gray-400">Enemy Units Destroyed</div>
            <div className="text-yellow-400">{playerStats.kills}</div>
          </div>
        </div>
        
        <div className="space-y-3">
          <button
            onClick={handleRestart}
            className="w-full bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 px-4 rounded flex items-center justify-center transition-colors"
          >
            <RotateCcw className="h-5 w-5 mr-2" />
            Play Again
          </button>
          
          <button
            onClick={() => setGameState('menu')}
            className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-3 px-4 rounded flex items-center justify-center transition-colors"
          >
            Return to Menu
          </button>
        </div>
      </div>
    </div>
  );
};

export default VictoryScreen;
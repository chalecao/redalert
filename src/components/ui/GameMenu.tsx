import React from 'react';
import { useGameStore } from '../../store/gameStore';
import { Siren, Play, Cog, Info, Github } from 'lucide-react';

const GameMenu: React.FC = () => {
  const { setGameState, initGame } = useGameStore();
  
  const handleStartGame = () => {
    initGame();
    setGameState('playing');
  };
  
  return (
    <div className="flex flex-col h-full w-full bg-gray-900 text-white">
      <div className="absolute inset-0 bg-black opacity-30"></div>
      
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center mb-4">
            <Siren className="h-10 w-10 text-red-500 mr-3" />
            <h1 className="text-5xl font-bold text-red-500 tracking-wider">
              COMMAND & CONQUER
            </h1>
            <Siren className="h-10 w-10 text-red-500 ml-3" />
          </div>
          <h2 className="text-2xl text-red-300 font-semibold tracking-wide">2.5D WEB EDITION</h2>
        </div>
        
        <div className="bg-gray-800/90 border border-red-600 rounded-lg shadow-lg p-8 w-full max-w-md">
          <div className="space-y-4">
            <button 
              className="command-button w-full py-3 flex items-center justify-center text-lg"
              onClick={handleStartGame}
            >
              <Play className="h-5 w-5 mr-2" />
              Start New Game
            </button>
            
            <button className="command-button w-full py-3 flex items-center justify-center text-lg opacity-70 cursor-not-allowed">
              <Cog className="h-5 w-5 mr-2" />
              Options
            </button>
            
            <button className="command-button w-full py-3 flex items-center justify-center text-lg opacity-70 cursor-not-allowed">
              <Info className="h-5 w-5 mr-2" />
              Tutorial
            </button>
          </div>
          
          <div className="mt-8 text-center text-sm text-gray-400">
            <p>Red Alert inspired RTS game built with React</p>
            <p className="mt-2">
              <a 
                href="https://github.com" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 flex items-center justify-center mt-2"
              >
                <Github className="h-4 w-4 mr-1" />
                Source Code
              </a>
            </p>
          </div>
        </div>
      </div>
      
      <div className="relative z-10 p-4 text-center text-gray-500 text-sm">
        &copy; 2025 C&C 2.5D Web Edition | For educational purposes only
      </div>
    </div>
  );
};

export default GameMenu;
import React, { useEffect } from 'react';
import GameBoard from './components/GameBoard';
import Header from './components/ui/Header';
import Sidebar from './components/ui/Sidebar';
import ControlPanel from './components/ui/ControlPanel';
import Minimap from './components/ui/Minimap';
import ResourceDisplay from './components/ui/ResourceDisplay';
import { useGameStore } from './store/gameStore';
import { Shield, AlertTriangle } from 'lucide-react';
import GameMenu from './components/ui/GameMenu';
import VictoryScreen from './components/ui/VictoryScreen';

function App() {
  const {
    initGame,
    gameState,
    setGameState,
    selectedUnits,
    resources,
    gameTime,
    setGameTime
  } = useGameStore();

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setGameTime(gameTime + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, gameTime, setGameTime]);

  // Handle game pause with ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setGameState(gameState === 'playing' ? 'paused' : 'playing');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, setGameState]);

  if (gameState === 'menu') {
    return <GameMenu />;
  }

  return (
    <div className="flex flex-col h-full w-full overflow-hidden bg-gray-900">
      <Header />

      <div className="flex flex-1 overflow-hidden">
        <Sidebar />

        <div className="flex-1 relative overflow-hidden">
          <GameBoard />

          {/* Selected unit count indicator */}
          {selectedUnits.length > 0 && (
            <div className="absolute top-4 right-4 bg-blue-900/80 border border-blue-500 p-2 rounded-md flex items-center">
              <Shield className="h-5 w-5 text-blue-400 mr-2" />
              <span className="text-blue-100 font-bold">{selectedUnits.length} units selected</span>
            </div>
          )}

          {/* Low resource warning */}
          {resources.credits < 100 && (
            <div className="absolute top-16 right-4 bg-red-900/80 border border-red-500 p-2 rounded-md flex items-center animate-pulse">
              <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-100 font-bold">Low resources!</span>
            </div>
          )}

          <ResourceDisplay />
          <Minimap />
        </div>
      </div>

      <ControlPanel />

      {gameState === 'victory' && <VictoryScreen />}

      {gameState === 'paused' && (
        <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="ui-panel max-w-md text-center">
            <h2 className="text-2xl font-bold mb-4 text-red-500">Game Paused</h2>
            <p className="mb-6 text-slate-300">Press ESC to resume or select an option below</p>
            <div className="flex justify-center gap-4">
              <button
                className="command-button"
                onClick={() => setGameState('playing')}
              >
                Resume
              </button>
              <button
                className="command-button"
                onClick={() => setGameState('menu')}
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
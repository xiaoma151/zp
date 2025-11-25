import React, { useState } from 'react';
import { AppState, GameConfig } from './types';
import { ConfigScreen } from './views/ConfigScreen';
import { GameScreen } from './views/GameScreen';
import { Plane } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [gameConfig, setGameConfig] = useState<GameConfig | null>(null);

  const startGame = (config: GameConfig) => {
    setGameConfig(config);
    setAppState(AppState.GAME);
  };

  const exitGame = () => {
    if (confirm("确定要退出当前游戏吗？进度将丢失。")) {
      setAppState(AppState.HOME);
      setGameConfig(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center font-sans text-gray-900">
      <div className="w-full h-full min-h-screen bg-gray-50 shadow-2xl overflow-hidden relative">
        
        {appState === AppState.HOME && (
          <div className="flex flex-col items-center justify-center h-screen p-6 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-white relative">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
            
            <div className="z-10 flex flex-col items-center w-full max-w-sm">
              <div className="bg-white/20 p-6 rounded-3xl backdrop-blur-md shadow-xl mb-8 border border-white/30 animate-bounce-short">
                <Plane className="w-16 h-16 text-white transform -rotate-45" />
              </div>
              
              <h1 className="text-4xl font-extrabold mb-2 text-center tracking-tight">趣玩飞行棋</h1>
              <p className="text-white/80 mb-12 text-center text-sm font-medium">自定义 • AI生成 • 聚会神器</p>
              
              <button 
                onClick={() => setAppState(AppState.SETUP)}
                className="w-full py-4 bg-white text-purple-600 rounded-2xl font-bold text-lg shadow-xl shadow-purple-900/20 active:scale-95 transition-all hover:bg-purple-50 flex items-center justify-center gap-2 group"
              >
                <span>创建房间</span>
                <span className="group-hover:translate-x-1 transition-transform">→</span>
              </button>
              
              <div className="mt-8 text-xs text-white/50">
                Powered by Gemini AI
              </div>
            </div>
          </div>
        )}

        {appState === AppState.SETUP && (
          <ConfigScreen 
            onStartGame={startGame} 
            onBack={() => setAppState(AppState.HOME)}
          />
        )}

        {appState === AppState.GAME && gameConfig && (
          <GameScreen config={gameConfig} onExit={exitGame} />
        )}
      </div>
    </div>
  );
};

export default App;
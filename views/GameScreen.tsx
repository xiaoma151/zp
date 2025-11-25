import React, { useState, useEffect, useRef } from 'react';
import { GameConfig, Player, TileType } from '../types';
import { Board } from '../components/Board';
import { Button, Modal } from '../components/ui';
import { Dices, RotateCcw, Home, Trophy, Skull, Flag } from 'lucide-react';

interface GameScreenProps {
  config: GameConfig;
  onExit: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({ config, onExit }) => {
  const [players, setPlayers] = useState<Player[]>(config.players);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [diceValue, setDiceValue] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [gameLog, setGameLog] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<{ title: string; content: string; type: TileType } | null>(null);

  const currentPlayer = players[currentPlayerIndex];
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto scroll logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [gameLog]);

  const addToLog = (text: string) => {
    setGameLog(prev => [...prev, text]);
  };

  const handleRollDice = async () => {
    if (isRolling) return;
    setIsRolling(true);

    // Animation simulation
    let rolls = 0;
    const interval = setInterval(() => {
      setDiceValue(Math.floor(Math.random() * 6) + 1);
      rolls++;
      if (rolls > 10) {
        clearInterval(interval);
        finalizeRoll();
      }
    }, 100);
  };

  const finalizeRoll = () => {
    const value = Math.floor(Math.random() * 6) + 1;
    setDiceValue(value);
    setIsRolling(false);
    movePlayer(currentPlayer.id, value);
  };

  const movePlayer = (playerId: number, steps: number) => {
    setPlayers(prev => {
      const newPlayers = [...prev];
      const pIndex = newPlayers.findIndex(p => p.id === playerId);
      const player = newPlayers[pIndex];
      const totalTiles = config.tiles.length;
      const maxIndex = totalTiles - 1;
      
      let newPos = player.position + steps;

      // Ring Logic: Wrap around if overshooting the end
      if (newPos > maxIndex) {
        // Modulo arithmetic creates the ring effect
        // Example: Length 20. Pos 18. Roll 3. -> 21 % 20 = 1 (Tile 2)
        newPos = newPos % totalTiles;
        
        // Check if the wrap-around landed exactly on the end (rare but possible with large rolls)
        if (newPos === maxIndex) {
           player.isFinished = true;
           addToLog(`🎉 ${player.name} 经过长途跋涉，刚好到达终点！`);
        } else {
           addToLog(`${player.name} 掷出 ${steps}，超出终点，重新回到第 ${newPos + 1} 格`);
        }
      } else {
        // Normal move
        if (newPos === maxIndex) {
          player.isFinished = true;
          addToLog(`🎉 ${player.name} 到达终点！`);
        } else {
          addToLog(`${player.name} 掷出 ${steps}，移动到 ${newPos + 1}`);
        }
      }
      
      player.position = newPos;
      
      // Check Tile Effect immediately after setting position (unless finished)
      if (!player.isFinished) {
        setTimeout(() => handleTileEvent(player, newPos), 500);
      }

      return newPlayers;
    });
  };

  const handleTileEvent = (player: Player, pos: number) => {
    const tile = config.tiles[pos];
    
    // Set modal content
    setCurrentEvent({
      title: tile.type === TileType.REWARD ? '🎉 获得奖励' :
             tile.type === TileType.PENALTY ? '⚠️ 遭遇惩罚' :
             tile.type === TileType.EVENT ? '🎲 触发事件' : 
             tile.type === TileType.START ? '🏠 起点' :
             tile.type === TileType.END ? '🏆 终点' : '📝 普通格',
      content: tile.content,
      type: tile.type
    });

    if (tile.type !== TileType.NORMAL && tile.type !== TileType.START) {
      setModalOpen(true);
    } else {
      // If normal, just next turn
      nextTurn();
    }
  };

  const handleEventConfirm = () => {
    setModalOpen(false);
    
    // Apply effects if any
    const player = players[currentPlayerIndex];
    const tile = config.tiles[player.position];
    
    if (tile.effectValue && tile.effectValue !== 0) {
      const steps = tile.effectValue;
      if (steps > 0) {
        addToLog(`${player.name} 触发效果：前进 ${steps} 步`);
      } else {
        addToLog(`${player.name} 触发效果：后退 ${Math.abs(steps)} 步`);
      }
      // Recursive move (without rolling)
      // Note: Effects also follow ring logic via movePlayer
      movePlayer(player.id, steps);
    } else {
      nextTurn();
    }
  };

  const nextTurn = () => {
    // Check if game over (all finished?) - For now just check current player
    if (players.every(p => p.isFinished)) {
      alert("游戏结束！所有玩家都已到达终点。");
      return;
    }

    let nextIndex = (currentPlayerIndex + 1) % players.length;
    // Skip finished players
    let attempts = 0;
    while (players[nextIndex].isFinished && attempts < players.length) {
      nextIndex = (nextIndex + 1) % players.length;
      attempts++;
    }
    
    // If everyone is finished
    if (attempts >= players.length) return;
    
    setCurrentPlayerIndex(nextIndex);
    setDiceValue(null);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 max-w-md mx-auto relative shadow-2xl overflow-hidden">
      {/* Top Bar - Increased Z-index and added relative positioning */}
      <div className="bg-white px-4 py-3 shadow-sm z-50 relative flex justify-between items-center">
        <button 
          onClick={onExit} 
          className="p-2 -ml-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-full transition-all cursor-pointer active:scale-95"
        >
          <Home className="w-5 h-5" />
        </button>
        <h1 className="font-bold text-gray-800 text-sm truncate max-w-[150px]">{config.themeName}</h1>
        <div className="w-5"></div>
      </div>

      {/* Main Board Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#f8fafc] pb-32 pt-4">
        <Board tiles={config.tiles} players={players} currentPlayerId={currentPlayer.id} />
      </div>

      {/* Bottom Control Area */}
      <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-30 p-6 pb-8">
        {/* Player Status Info */}
        <div className="flex justify-between items-end mb-6">
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 font-medium mb-1">当前回合</span>
            <div className="flex items-center gap-2">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold shadow-md"
                style={{ backgroundColor: currentPlayer.color }}
              >
                {currentPlayer.name.charAt(0)}
              </div>
              <div>
                <div className="font-bold text-gray-800">{currentPlayer.name}</div>
                <div className="text-xs text-gray-500">
                  当前位置: 第 {currentPlayer.position + 1} 格
                </div>
              </div>
            </div>
          </div>

          {/* Dice Display */}
          <div className="flex flex-col items-center">
             {diceValue !== null ? (
               <div className="w-12 h-12 bg-gray-900 rounded-xl flex items-center justify-center text-white font-bold text-2xl shadow-inner">
                 {diceValue}
               </div>
             ) : (
               <div className="w-12 h-12 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center text-gray-300">
                 ?
               </div>
             )}
          </div>
        </div>

        {/* Action Button */}
        <Button 
          size="lg" 
          onClick={handleRollDice} 
          disabled={isRolling || currentPlayer.isFinished}
          className={`w-full shadow-xl transition-all ${isRolling ? 'scale-95 opacity-80' : 'hover:scale-[1.02]'}`}
          icon={Dices}
        >
          {isRolling ? '掷骰子中...' : '掷骰子'}
        </Button>
      </div>

      {/* Game Log Toast (Top Overlay) */}
      <div className="absolute top-14 left-4 right-4 pointer-events-none z-10 flex flex-col gap-1">
        {gameLog.slice(-2).map((log, i) => (
          <div key={i} className="bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full self-start animate-in fade-in slide-in-from-top-2">
            {log}
          </div>
        ))}
      </div>

      {/* Event Modal */}
      <Modal 
        isOpen={modalOpen} 
        onClose={() => {}} // Force user to click confirm
        title={currentEvent?.title || ''}
        footer={
          <Button onClick={handleEventConfirm} className="w-full">
            知道了
          </Button>
        }
      >
        <div className="flex flex-col items-center text-center py-4">
          <div className={`
            w-16 h-16 rounded-2xl flex items-center justify-center mb-4 text-3xl
            ${currentEvent?.type === TileType.REWARD ? 'bg-green-100 text-green-600' : ''}
            ${currentEvent?.type === TileType.PENALTY ? 'bg-red-100 text-red-600' : ''}
            ${currentEvent?.type === TileType.EVENT ? 'bg-blue-100 text-blue-600' : ''}
            ${currentEvent?.type === TileType.END ? 'bg-yellow-100 text-yellow-600' : ''}
            ${currentEvent?.type === TileType.START ? 'bg-purple-100 text-purple-600' : ''}
          `}>
            {currentEvent?.type === TileType.REWARD && <Trophy className="w-8 h-8" />}
            {currentEvent?.type === TileType.PENALTY && <Skull className="w-8 h-8" />}
            {currentEvent?.type === TileType.EVENT && <Dices className="w-8 h-8" />}
            {currentEvent?.type === TileType.END && <Flag className="w-8 h-8" />}
            {currentEvent?.type === TileType.START && <Home className="w-8 h-8" />}
            {/* Default Icon for Normal */}
            {currentEvent?.type === TileType.NORMAL && <div className="text-2xl">📝</div>}
          </div>
          <p className="text-xl font-bold text-gray-800 mb-2">{currentEvent?.content}</p>
          <p className="text-sm text-gray-500">
            {currentPlayer.name} 需要执行上述内容
          </p>
        </div>
      </Modal>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { GameConfig, Player, TileData, TileType } from '../types';
import { Button, Input, Card, Modal } from '../components/ui';
import { Plus, Trash2, Wand2, Play, Users, Settings2, Edit3, Grid, ChevronLeft, Save, FolderOpen } from 'lucide-react';
import { generateBoardTheme } from '../services/ai';

interface ConfigScreenProps {
  onStartGame: (config: GameConfig) => void;
  onBack: () => void;
  initialConfig?: GameConfig;
}

// Default colors for players
const PLAYER_COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#f59e0b'];

interface SavedBoard {
  id: string;
  name: string;
  themeName: string;
  tileCount: number;
  tiles: TileData[];
  updatedAt: number;
}

export const ConfigScreen: React.FC<ConfigScreenProps> = ({ onStartGame, onBack, initialConfig }) => {
  const [themeName, setThemeName] = useState('我的快乐棋局');
  const [playerCount, setPlayerCount] = useState(2);
  const [tileCount, setTileCount] = useState(20);
  
  const [tiles, setTiles] = useState<TileData[]>(() => {
    // Default tiles if none provided
    const defaults: TileData[] = [
      { id: 0, type: TileType.START, content: "起点", effectValue: 0 },
      ...Array.from({ length: 18 }, (_, i) => ({ id: i + 1, type: TileType.NORMAL, content: "前进", effectValue: 0 })),
      { id: 19, type: TileType.END, content: "终点", effectValue: 0 }
    ];
    return defaults;
  });
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [editingTile, setEditingTile] = useState<TileData | null>(null);

  // Saved Boards State
  const [savedBoards, setSavedBoards] = useState<SavedBoard[]>([]);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [saveName, setSaveName] = useState('');

  // Load Saved Boards from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('flight_chess_boards');
    if (saved) {
      try {
        setSavedBoards(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved boards", e);
      }
    }
  }, []);

  const handleTileCountChange = (countStr: string) => {
    let count = parseInt(countStr);
    if (isNaN(count)) return;
    // Limit between 10 and 60
    if (count < 10) count = 10;
    if (count > 60) count = 60;
    
    setTileCount(count);
    
    setTiles(prev => {
      const start = prev[0];
      const end = prev[prev.length - 1];
      
      // Current middle tiles (exclude start/end)
      let middle = prev.slice(1, -1);
      const targetMiddleCount = count - 2;
      
      if (targetMiddleCount > middle.length) {
        // Add new tiles
        const needed = targetMiddleCount - middle.length;
        const newTiles = Array.from({ length: needed }, (_, i) => ({
          id: 0, // Temp ID, fixed later
          type: TileType.NORMAL,
          content: "前进",
          effectValue: 0
        }));
        middle = [...middle, ...newTiles];
      } else if (targetMiddleCount < middle.length) {
        // Trim from end of middle
        middle = middle.slice(0, targetMiddleCount);
      }
      
      // Reconstruct and re-index
      const result = [start, ...middle, end].map((t, index) => ({
        ...t,
        id: index,
        // Ensure Types are correct for start/end positions even if moved
        type: (index === 0) ? TileType.START : (index === count - 1) ? TileType.END : (t.type === TileType.START || t.type === TileType.END ? TileType.NORMAL : t.type)
      }));
      
      // Fix content if type changed back to normal
      result.forEach(t => {
        if (t.type === TileType.NORMAL && (t.content === '起点' || t.content === '终点')) {
           t.content = "前进";
        }
      });
      
      return result;
    });
  };

  const handleAiGenerate = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      // Generate content for the middle tiles based on current tileCount
      const generatedTiles = await generateBoardTheme(aiPrompt, tiles.length);
      
      // Preserve Start and End, replace middle
      const newTiles = [
        tiles[0],
        ...generatedTiles,
        tiles[tiles.length - 1]
      ].map((t, i) => ({ ...t, id: i })); // Re-index

      setTiles(newTiles);
      setThemeName(aiPrompt);
      setShowAiModal(false);
    } catch (e) {
      alert("AI生成失败，请稍后重试");
    } finally {
      setIsGenerating(false);
    }
  };

  const updateTile = (id: number, updates: Partial<TileData>) => {
    setTiles(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    
    // Update the local editing state so the modal UI reflects changes immediately
    if (editingTile && editingTile.id === id) {
      setEditingTile(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const handleSaveBoard = () => {
    if (!saveName.trim()) return;
    
    const newBoard: SavedBoard = {
      id: Date.now().toString(),
      name: saveName,
      themeName,
      tileCount,
      tiles,
      updatedAt: Date.now()
    };

    const newSavedBoards = [newBoard, ...savedBoards];
    setSavedBoards(newSavedBoards);
    localStorage.setItem('flight_chess_boards', JSON.stringify(newSavedBoards));
    setShowSaveModal(false);
    setSaveName('');
  };

  const handleDeleteBoard = (id: string) => {
    if (!confirm("确定要删除这个棋盘存档吗？")) return;
    const newSavedBoards = savedBoards.filter(b => b.id !== id);
    setSavedBoards(newSavedBoards);
    localStorage.setItem('flight_chess_boards', JSON.stringify(newSavedBoards));
  };

  const handleLoadBoard = (board: SavedBoard) => {
    if (confirm("加载存档将覆盖当前配置，是否继续？")) {
      setThemeName(board.themeName);
      setTileCount(board.tileCount);
      setTiles(board.tiles);
      setShowLoadModal(false);
    }
  };

  const handleStart = () => {
    const players: Player[] = Array.from({ length: playerCount }, (_, i) => ({
      id: i + 1,
      name: `P${i + 1}`,
      avatar: '',
      color: PLAYER_COLORS[i % PLAYER_COLORS.length],
      position: 0,
      isFinished: false,
      skipTurn: false
    }));
    
    onStartGame({ themeName, tiles, players });
  };

  return (
    <div className="pb-24 max-w-md mx-auto">
      {/* Header */}
      <div className="bg-white p-4 pt-6 rounded-b-3xl shadow-sm mb-6 flex items-center justify-between sticky top-0 z-10">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        
        <div className="text-center">
           <h1 className="text-lg font-bold text-gray-800">配置游戏</h1>
        </div>

        <button 
          onClick={() => setShowLoadModal(true)}
          className="p-2 -mr-2 text-primary hover:bg-purple-50 rounded-full transition-colors flex flex-col items-center justify-center gap-0.5"
        >
          <FolderOpen className="w-5 h-5" />
          <span className="text-[10px] font-bold">我的</span>
        </button>
      </div>

      <div className="px-4 space-y-6">
        {/* Game Settings */}
        <Card>
          <div className="flex items-center gap-2 mb-4 text-gray-800 font-semibold">
            <Settings2 className="w-5 h-5 text-primary" />
            <span>基本设置</span>
          </div>
          <div className="space-y-4">
            <Input 
              label="游戏主题名称" 
              value={themeName} 
              onChange={e => setThemeName(e.target.value)} 
              placeholder="例如：周末大冒险"
            />
            
            <div className="flex gap-4">
              <div className="flex-1">
                 <label className="block text-xs font-medium text-gray-500 mb-2 ml-1">玩家人数</label>
                 <div className="flex h-10 bg-gray-100 rounded-xl p-1">
                  {[1, 2, 3, 4].map(num => (
                    <button
                      key={num}
                      onClick={() => setPlayerCount(num)}
                      className={`flex-1 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-1 ${
                        playerCount === num 
                          ? 'bg-white text-primary shadow-sm' 
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <Users className="w-3 h-3" />
                      {num}
                    </button>
                  ))}
                 </div>
              </div>
              
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-2 ml-1">格数 (10-60)</label>
                <div className="relative">
                  <input
                    type="number"
                    min={10}
                    max={60}
                    value={tileCount}
                    onChange={(e) => handleTileCountChange(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-purple-100 outline-none transition-all text-center font-medium"
                  />
                  <Grid className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Tile Editor Header */}
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-gray-800 ml-1">地图关卡 ({tiles.length})</h2>
          <Button 
            variant="secondary" 
            size="sm" 
            icon={Wand2} 
            onClick={() => setShowAiModal(true)}
            className="!text-purple-600 !border-purple-200"
          >
            AI 一键生成
          </Button>
        </div>

        {/* Tile List */}
        <div className="space-y-3">
          {tiles.map((tile, index) => (
            <div 
              key={tile.id} 
              onClick={() => setEditingTile(tile)}
              className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3 active:scale-[0.99] transition-transform cursor-pointer"
            >
              <div className={`
                w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold shrink-0
                ${tile.type === TileType.START || tile.type === TileType.END ? 'bg-gray-800 text-white' : ''}
                ${tile.type === TileType.REWARD ? 'bg-green-100 text-green-700' : ''}
                ${tile.type === TileType.PENALTY ? 'bg-red-100 text-red-700' : ''}
                ${tile.type === TileType.EVENT ? 'bg-blue-100 text-blue-700' : ''}
                ${tile.type === TileType.NORMAL ? 'bg-gray-100 text-gray-500' : ''}
              `}>
                {index + 1}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-bold px-1.5 py-0.5 rounded bg-gray-50 text-gray-500 uppercase">
                    {tile.type === TileType.NORMAL ? '普通' : 
                     tile.type === TileType.REWARD ? '奖励' :
                     tile.type === TileType.PENALTY ? '惩罚' :
                     tile.type === TileType.EVENT ? '事件' : 
                     tile.type === TileType.START ? '起点' : '终点'}
                  </span>
                </div>
                <p className="text-sm text-gray-700 truncate font-medium">{tile.content}</p>
              </div>
              <Edit3 className="w-4 h-4 text-gray-300" />
            </div>
          ))}
        </div>
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 left-0 right-0 px-6 flex gap-3 items-center justify-center max-w-md mx-auto">
        <Button 
          size="lg" 
          onClick={() => {
            setSaveName(themeName);
            setShowSaveModal(true);
          }}
          className="w-14 h-[52px] !px-0 bg-white !text-gray-700 shadow-lg shadow-gray-200 hover:bg-gray-50 flex items-center justify-center shrink-0"
        >
          <Save className="w-6 h-6" />
        </Button>
        <Button size="lg" icon={Play} onClick={handleStart} className="flex-1 shadow-xl shadow-purple-200">
          开始游戏
        </Button>
      </div>

      {/* AI Modal */}
      <Modal 
        isOpen={showAiModal} 
        onClose={() => setShowAiModal(false)} 
        title="AI 创意生成"
        footer={
          <Button onClick={handleAiGenerate} isLoading={isGenerating} className="w-full">
            生成关卡
          </Button>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-500">
            AI 将自动为你填满中间的 <b>{tiles.length - 2}</b> 个关卡。
          </p>
          <Input 
            autoFocus
            placeholder="例如：真心话大冒险、公司团建、儿童识字..."
            value={aiPrompt}
            onChange={e => setAiPrompt(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {['情侣互动', '聚会喝酒', '健身挑战', '英语学习'].map(tag => (
              <span 
                key={tag}
                onClick={() => setAiPrompt(tag)}
                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-lg cursor-pointer hover:bg-gray-200"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </Modal>

      {/* Save Modal */}
      <Modal
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        title="保存棋盘"
        footer={
          <Button onClick={handleSaveBoard} className="w-full">保存</Button>
        }
      >
        <div className="space-y-4">
          <Input 
            label="给这个棋盘起个名字"
            placeholder="例如：我的聚会专属版"
            value={saveName}
            onChange={e => setSaveName(e.target.value)}
            autoFocus
          />
          <p className="text-xs text-gray-500">保存后可在右上角“我的”中找到并重复使用。</p>
        </div>
      </Modal>

      {/* Load Modal (My Boards) */}
      <Modal
        isOpen={showLoadModal}
        onClose={() => setShowLoadModal(false)}
        title="我的棋盘"
      >
        <div className="space-y-3 max-h-[60vh] overflow-y-auto custom-scrollbar -mx-2 px-2">
          {savedBoards.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>暂无保存的棋盘</p>
            </div>
          ) : (
            savedBoards.map(board => (
              <div key={board.id} className="bg-gray-50 p-3 rounded-xl border border-gray-100 flex items-center justify-between group">
                <div className="flex-1 cursor-pointer" onClick={() => handleLoadBoard(board)}>
                  <h4 className="font-bold text-gray-800">{board.name}</h4>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {board.tileCount}个格子 • {new Date(board.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <button 
                  onClick={() => handleDeleteBoard(board.id)}
                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* Edit Tile Modal */}
      <Modal
        isOpen={!!editingTile}
        onClose={() => setEditingTile(null)}
        title={`编辑第 ${editingTile ? tiles.indexOf(editingTile) + 1 : 0} 关`}
        footer={
          <Button onClick={() => setEditingTile(null)} className="w-full">完成</Button>
        }
      >
        {editingTile && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">类型</label>
              <div className="grid grid-cols-4 gap-2">
                {[TileType.NORMAL, TileType.REWARD, TileType.PENALTY, TileType.EVENT].map(type => (
                  <button
                    key={type}
                    onClick={() => updateTile(editingTile.id, { type })}
                    disabled={editingTile.type === TileType.START || editingTile.type === TileType.END}
                    className={`p-2 rounded-lg text-xs font-bold border ${
                      editingTile.type === type 
                        ? 'bg-primary/10 border-primary text-primary' 
                        : 'bg-white border-gray-200 text-gray-500 disabled:opacity-50'
                    }`}
                  >
                    {type === TileType.NORMAL ? '普通' : 
                     type === TileType.REWARD ? '奖励' :
                     type === TileType.PENALTY ? '惩罚' : '事件'}
                  </button>
                ))}
              </div>
            </div>
            
            <Input 
              label="内容描述" 
              value={editingTile.content}
              onChange={e => updateTile(editingTile.id, { content: e.target.value })}
            />

            {(editingTile.type === TileType.REWARD || editingTile.type === TileType.PENALTY) && (
              <Input 
                type="number"
                label="步数影响 (正数前进，负数后退)" 
                value={editingTile.effectValue}
                onChange={e => updateTile(editingTile.id, { effectValue: parseInt(e.target.value) || 0 })}
              />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
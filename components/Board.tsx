import React from 'react';
import { Player, TileData, TileType } from '../types';
import { Trophy, Skull, Star, HelpCircle, Flag, Home } from 'lucide-react';

interface BoardProps {
  tiles: TileData[];
  players: Player[];
  currentPlayerId: number;
}

const getTileColor = (type: TileType) => {
  switch (type) {
    case TileType.START: return 'bg-purple-100 border-purple-300 text-purple-700';
    case TileType.END: return 'bg-yellow-100 border-yellow-300 text-yellow-700';
    case TileType.REWARD: return 'bg-green-100 border-green-300 text-green-700';
    case TileType.PENALTY: return 'bg-red-100 border-red-300 text-red-700';
    case TileType.EVENT: return 'bg-blue-100 border-blue-300 text-blue-700';
    default: return 'bg-white border-gray-200 text-gray-600';
  }
};

const getTileIcon = (type: TileType) => {
  switch (type) {
    case TileType.START: return <Home className="w-4 h-4" />;
    case TileType.END: return <Flag className="w-4 h-4" />;
    case TileType.REWARD: return <Trophy className="w-4 h-4" />;
    case TileType.PENALTY: return <Skull className="w-4 h-4" />;
    case TileType.EVENT: return <HelpCircle className="w-4 h-4" />;
    default: return <Star className="w-3 h-3 opacity-20" />;
  }
};

export const Board: React.FC<BoardProps> = ({ tiles, players, currentPlayerId }) => {
  // Logic to render tiles in a snake pattern (Left->Right, Right->Left)
  // We assume a 4-column grid for mobile friendliness
  const columns = 4;
  
  // Prepare grid cells. 
  // We need to re-order the display based on rows to create the "Snake" effect.
  // Row 0: 0, 1, 2, 3 (L->R)
  // Row 1: 7, 6, 5, 4 (R->L)
  // Row 2: 8, 9, 10, 11 (L->R)
  
  const rows = Math.ceil(tiles.length / columns);
  const gridCells = [];

  for (let r = 0; r < rows; r++) {
    const rowTiles = [];
    for (let c = 0; c < columns; c++) {
      const index = r * columns + c;
      if (index < tiles.length) {
        rowTiles.push(tiles[index]);
      }
    }
    
    // Reverse even rows (0-indexed, so actually odd visual rows 1, 3, 5...)
    // Wait, physically Row 0 is Top. Let's say Row 1 (index 1) should be reversed to connect with Row 0 end.
    if (r % 2 === 1) {
      rowTiles.reverse();
    }
    
    gridCells.push(...rowTiles);
  }

  return (
    <div className="grid grid-cols-4 gap-2 w-full max-w-md mx-auto p-4 select-none">
      {gridCells.map((tile, index) => {
        // Find players on this tile
        const playersHere = players.filter(p => p.position === tiles.indexOf(tile));
        
        // Determine connector borders
        const row = Math.floor(index / columns);
        // This visual logic is complex for pure CSS grid, so we stick to simple tiles 
        // and let the numbers/arrows guide the eye if needed. 
        // Or simply add a small arrow index.
        
        return (
          <div 
            key={tile.id} 
            className={`
              aspect-square rounded-xl border-2 flex flex-col items-center justify-between p-1 relative shadow-sm transition-all
              ${getTileColor(tile.type)}
              ${playersHere.length > 0 ? 'ring-2 ring-offset-2 ring-indigo-500 z-10' : 'z-0'}
            `}
          >
            {/* Tile Number/ID */}
            <span className="text-[10px] font-bold opacity-50 absolute top-1 left-1">{tiles.indexOf(tile) + 1}</span>
            
            {/* Icon */}
            <div className="mt-2">
               {getTileIcon(tile.type)}
            </div>

            {/* Content Preview (Truncated) */}
            <div className="text-[10px] text-center leading-tight line-clamp-2 w-full overflow-hidden px-0.5 font-medium">
              {tile.content}
            </div>

            {/* Players on Tile */}
            <div className="absolute -bottom-2 -right-2 flex -space-x-1">
              {playersHere.map(p => (
                <div 
                  key={p.id} 
                  className={`w-6 h-6 rounded-full border-2 border-white shadow-md flex items-center justify-center text-[10px] text-white font-bold transform transition-transform ${p.id === currentPlayerId ? 'scale-110 -translate-y-1' : ''}`}
                  style={{ backgroundColor: p.color }}
                >
                  {p.name.charAt(0)}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};
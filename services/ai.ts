import { TileData, TileType } from "../types";

// 模拟主题数据生成器
const generateThemeBasedTiles = (themeDescription: string, tileCount: number): TileData[] => {
  const middleCount = tileCount - 2; // 排除起点和终点
  
  // 根据主题生成不同类型的格子内容
  const themeKeywords = themeDescription.toLowerCase();
  
  // 定义一些基于主题的模板内容
  const templates: Record<string, string[]> = {
    normal: ["继续前进", "稳步前行", "保持节奏", "稳步推进", "加油努力"],
    reward: ["前进2步", "获得奖励", "额外机会", "幸运加成", "加速前进", "双倍奖励"],
    penalty: ["后退1步", "暂停一轮", "小惩罚", "稍作休息", "重新开始"],
    event: ["真心话", "大冒险", "才艺表演", "回答问题", "挑战任务", "即兴表演"]
  };
  
  // 根据主题关键词选择内容风格
  let rewardRatio = 0.3;
  let penaltyRatio = 0.2;
  let eventRatio = 0.2;
  
  if (themeKeywords.includes("冒险") || themeKeywords.includes("挑战")) {
    eventRatio = 0.4;
    rewardRatio = 0.2;
  } else if (themeKeywords.includes("奖励") || themeKeywords.includes("幸运")) {
    rewardRatio = 0.5;
    penaltyRatio = 0.1;
  } else if (themeKeywords.includes("惩罚") || themeKeywords.includes("困难")) {
    penaltyRatio = 0.4;
    rewardRatio = 0.1;
  }
  
  const tiles: TileData[] = [];
  
  for (let i = 0; i < middleCount; i++) {
    let type: TileType = TileType.NORMAL;
    let content = templates.normal[i % templates.normal.length];
    let effectValue = 0;
    
    // 根据比例分配类型
    const rand = Math.random();
    if (rand < rewardRatio) {
      // 奖励
      type = TileType.REWARD;
      content = templates.reward[i % templates.reward.length];
      effectValue = Math.floor(Math.random() * 3) + 1; // 1-3步
    } else if (rand < rewardRatio + penaltyRatio) {
      // 惩罚
      type = TileType.PENALTY;
      content = templates.penalty[i % templates.penalty.length];
      effectValue = -(Math.floor(Math.random() * 2) + 1); // -1 或 -2步
    } else if (rand < rewardRatio + penaltyRatio + eventRatio) {
      // 事件
      type = TileType.EVENT;
      content = templates.event[i % templates.event.length];
    } else {
      // 普通
      type = TileType.NORMAL;
      // 根据主题生成内容
      if (themeDescription && themeDescription.trim()) {
        content = `${themeDescription} - 第${i + 1}步`;
      } else {
        content = templates.normal[i % templates.normal.length];
      }
    }
    
    tiles.push({
      id: i + 1,
      type,
      content,
      effectValue
    });
  }
  
  return tiles;
};

export const generateBoardTheme = async (themeDescription: string, tileCount: number = 20): Promise<TileData[]> => {
  // 模拟异步延迟，让体验更真实
  await new Promise(resolve => setTimeout(resolve, 500));
  
  try {
    // 使用本地生成器替代 AI
    const tiles = generateThemeBasedTiles(themeDescription, tileCount);
    return tiles;
  } catch (error) {
    console.error("生成失败:", error);
    // 返回默认内容
    return Array(tileCount - 2).fill(null).map((_, i) => ({
      id: i + 1,
      type: TileType.NORMAL,
      content: themeDescription ? `${themeDescription} - 第${i + 1}步` : `第${i + 1}步`,
      effectValue: 0
    }));
  }
};
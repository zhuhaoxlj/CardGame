// 花色类型
export type Suit = 'spades' | 'hearts' | 'diamonds' | 'clubs';

// 牌面值类型
export type Rank = 'A' | 'K' | 'Q' | 'J' | '10' | '9' | '8' | '7' | '6' | '5' | '4' | '3' | '2';

// 卡牌类型
export interface Card {
  suit: Suit;
  rank: Rank;
  id: string;
}

// 玩家位置
export type PlayerPosition = 'top' | 'left' | 'right' | 'bottom';

// 队伍
export type Team = 'team1' | 'team2';

// 玩家
export interface Player {
  id: string;
  position: PlayerPosition;
  team: Team;
  name: string;
  hand: Card[];
}

// 出牌记录
export interface PlayedCard {
  card: Card;
  playerId: string;
  playerPosition: PlayerPosition;
}

// 游戏阶段
export type GamePhase = 'determine-first' | 'select-trump' | 'playing' | 'finished';

// 游戏状态
export interface GameState {
  players: Player[];
  deck: Card[];
  currentPlayerIndex: number;
  firstPlayerIndex: number;
  trumpSuit: Suit | null;
  currentTrick: PlayedCard[];
  leadSuit: Suit | null;
  scores: { team1: number; team2: number };
  winningTeam: Team | null;
  phase: GamePhase;
  trickNumber: number;
}

// 花色优先级顺序
export const SUIT_PRIORITY: Record<Suit, number> = {
  spades: 3,    // 黑桃
  hearts: 2,    // 红心
  clubs: 1,     // 梅花
  diamonds: 0,  // 方块
};

// 牌面优先级
export const RANK_PRIORITY: Record<Rank, number> = {
  'A': 12, 'K': 11, 'Q': 10, 'J': 9, '10': 8,
  '9': 7, '8': 6, '7': 5, '6': 4, '5': 3, '4': 2, '3': 1, '2': 0
};

// 花色中文名称
export const SUIT_NAMES: Record<Suit, string> = {
  spades: '黑桃',
  hearts: '红心',
  diamonds: '方块',
  clubs: '梅花',
};

// 花色符号
export const SUIT_SYMBOLS: Record<Suit, string> = {
  spades: '♠',
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
};

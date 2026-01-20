import type { Card, Suit, Rank, PlayedCard } from '../types/game';
import { SUIT_PRIORITY, RANK_PRIORITY } from '../types/game';

// 创建一副牌
export function createDeck(): Card[] {
  const suits: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];
  const ranks: Rank[] = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2'];
  const deck: Card[] = [];

  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({
        suit,
        rank,
        id: `${suit}-${rank}`,
      });
    }
  }

  return deck;
}

// 洗牌
export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// 发牌
export function dealCards(deck: Card[], playerCount: number, cardsPerPlayer: number): {
  remainingDeck: Card[];
  dealtCards: Card[][];
} {
  const dealtCards: Card[][] = Array.from({ length: playerCount }, () => []);
  const remainingDeck = [...deck];

  for (let i = 0; i < cardsPerPlayer; i++) {
    for (let j = 0; j < playerCount; j++) {
      if (remainingDeck.length > 0) {
        dealtCards[j].push(remainingDeck.shift()!);
      }
    }
  }

  return { remainingDeck, dealtCards };
}

// 比较两张牌的大小
// 返回: 1 表示 card1 大, -1 表示 card2 大, 0 表示相等
export function compareCards(
  card1: Card,
  card2: Card,
  trumpSuit: Suit | null,
  leadSuit: Suit | null
): number {
  // 1. 判断是否是主花色
  const card1IsTrump = trumpSuit !== null && card1.suit === trumpSuit;
  const card2IsTrump = trumpSuit !== null && card2.suit === trumpSuit;

  if (card1IsTrump && !card2IsTrump) return 1;
  if (!card1IsTrump && card2IsTrump) return -1;

  // 2. 判断是否是领出牌色（都非主花色时）
  if (!card1IsTrump && !card2IsTrump && leadSuit !== null) {
    const card1IsLead = card1.suit === leadSuit;
    const card2IsLead = card2.suit === leadSuit;

    if (card1IsLead && !card2IsLead) return 1;
    if (!card1IsLead && card2IsLead) return -1;
  }

  // 3. 都是非领出牌色，按花色优先级比较
  if (!card1IsTrump && !card2IsTrump) {
    const suit1Priority = SUIT_PRIORITY[card1.suit];
    const suit2Priority = SUIT_PRIORITY[card2.suit];

    if (suit1Priority !== suit2Priority) {
      return suit1Priority > suit2Priority ? 1 : -1;
    }
  }

  // 4. 花色相同，比较牌面大小
  const rank1Priority = RANK_PRIORITY[card1.rank];
  const rank2Priority = RANK_PRIORITY[card2.rank];

  if (rank1Priority !== rank2Priority) {
    return rank1Priority > rank2Priority ? 1 : -1;
  }

  return 0;
}

// 找出本轮最大的牌
export function findWinningCard(
  playedCards: PlayedCard[],
  trumpSuit: Suit | null,
  leadSuit: Suit | null
): PlayedCard | null {
  if (playedCards.length === 0) return null;

  let winner = playedCards[0];

  for (let i = 1; i < playedCards.length; i++) {
    const current = playedCards[i];
    if (compareCards(current.card, winner.card, trumpSuit, leadSuit) > 0) {
      winner = current;
    }
  }

  return winner;
}

// 检查玩家是否必须跟随领出花色
export function mustFollowSuit(hand: Card[], leadSuit: Suit): boolean {
  return hand.some(card => card.suit === leadSuit);
}

// 检查出牌是否合法
export function isPlayValid(
  card: Card,
  hand: Card[],
  leadSuit: Suit | null
): boolean {
  if (!leadSuit) return true; // 首家出牌，任何牌都合法
  if (card.suit === leadSuit) return true; // 跟随领出花色
  return !mustFollowSuit(hand, leadSuit); // 没有领出花色的牌时，可以出其他花色
}

// 计算一手牌中每种花色的数量
export function countSuites(hand: Card[]): Record<Suit, number> {
  const counts: Record<Suit, number> = {
    spades: 0,
    hearts: 0,
    diamonds: 0,
    clubs: 0,
  };

  for (const card of hand) {
    counts[card.suit]++;
  }

  return counts;
}

// 只比较牌面数字大小（不考虑花色）
// 用于确定一号玩家
export function compareCardsByRankOnly(card1: Card, card2: Card): number {
  const rank1Priority = RANK_PRIORITY[card1.rank];
  const rank2Priority = RANK_PRIORITY[card2.rank];

  if (rank1Priority !== rank2Priority) {
    return rank1Priority > rank2Priority ? 1 : -1;
  }
  return 0; // 牌面相同则相等
}

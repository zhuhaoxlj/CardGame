import { useState, useCallback } from 'react';
import type { GameState, Card, Player, PlayerPosition, Team, GamePhase, Suit } from '../types/game';
import {
  createDeck,
  shuffleDeck,
  dealCards,
  findWinningCard,
  isPlayValid,
  compareCards,
  compareCardsByRankOnly,
  countSuites,
} from '../utils/gameLogic';

// 初始化玩家
function createInitialPlayers(): Player[] {
  return [
    { id: 'player-bottom', position: 'bottom', team: 'team1', name: '你 (A)', hand: [] },
    { id: 'player-left', position: 'left', team: 'team2', name: 'B', hand: [] },
    { id: 'player-top', position: 'top', team: 'team1', name: 'C', hand: [] },
    { id: 'player-right', position: 'right', team: 'team2', name: 'D', hand: [] },
  ];
}

export function useGameState() {
  const [gameState, setGameState] = useState<GameState>(() => ({
    players: createInitialPlayers(),
    deck: [],
    currentPlayerIndex: 0,
    firstPlayerIndex: 0,
    trumpSuit: null,
    currentTrick: [],
    leadSuit: null,
    scores: { team1: 0, team2: 0 },
    winningTeam: null,
    phase: 'determine-first',
    trickNumber: 0,
  }));

  // 开始新游戏 - 确定一号玩家
  const startDetermineFirstPlayer = useCallback(() => {
    const deck = shuffleDeck(createDeck());
    const { remainingDeck, dealtCards } = dealCards(deck, 4, 1);

    const players = gameState.players.map((player, index) => ({
      ...player,
      hand: dealtCards[index],
    }));

    // 找出最大的牌
    let firstPlayerIndex = 0;
    let maxCard = players[0].hand[0];

    for (let i = 1; i < players.length; i++) {
      if (compareCardsByRankOnly(players[i].hand[0], maxCard) > 0) {
        maxCard = players[i].hand[0];
        firstPlayerIndex = i;
      }
    }

    setGameState(prev => ({
      ...prev,
      players,
      deck: remainingDeck,
      currentPlayerIndex: firstPlayerIndex,
      firstPlayerIndex,
    }));
  }, [gameState.players]);

  // 开始发牌
  const startDealing = useCallback(() => {
    setGameState(prev => {
      let deck = [...prev.deck];
      let players = [...prev.players];

      // 第一轮：每人发5张
      let round1 = dealCards(deck, 4, 5);
      deck = round1.remainingDeck;
      players = players.map((p, i) => ({ ...p, hand: [...p.hand, ...round1.dealtCards[i]] }));

      return {
        ...prev,
        players,
        deck,
        phase: 'select-trump',
      };
    });
  }, []);

  // 选择主花色
  const selectTrumpSuit = useCallback((suit: Suit) => {
    setGameState(prev => {
      let deck = [...prev.deck];
      let players = [...prev.players];

      // 继续发第二轮、第三轮，每人各4张
      let round2 = dealCards(deck, 4, 4);
      deck = round2.remainingDeck;
      players = players.map((p, i) => ({ ...p, hand: [...p.hand, ...round2.dealtCards[i]] }));

      let round3 = dealCards(deck, 4, 4);
      deck = round3.remainingDeck;
      players = players.map((p, i) => ({ ...p, hand: [...p.hand, ...round3.dealtCards[i]] }));

      return {
        ...prev,
        players,
        deck,
        trumpSuit: suit,
        phase: 'playing',
        trickNumber: 1,
      };
    });
  }, []);

  // AI 自动选择主花色（选手牌中最多的花色）
  const autoSelectTrumpForAI = useCallback(() => {
    const firstPlayer = gameState.players[gameState.firstPlayerIndex];
    const counts = countSuites(firstPlayer.hand);

    // 找出最多的花色
    let maxSuit: Suit = 'spades';
    let maxCount = 0;
    for (const [suit, count] of Object.entries(counts)) {
      if (count > maxCount) {
        maxCount = count;
        maxSuit = suit as Suit;
      }
    }

    selectTrumpSuit(maxSuit);
  }, [gameState.players, gameState.firstPlayerIndex, selectTrumpSuit]);

  // 出牌
  const playCard = useCallback((playerId: string, card: Card) => {
    setGameState(prev => {
      const currentPlayer = prev.players[prev.currentPlayerIndex];

      // 验证出牌是否合法
      if (!isPlayValid(card, currentPlayer.hand, prev.leadSuit)) {
        return prev;
      }

      const newPlayers = prev.players.map(p => {
        if (p.id === playerId) {
          return {
            ...p,
            hand: p.hand.filter(c => c.id !== card.id),
          };
        }
        return p;
      });

      const newPlayedCard = {
        card,
        playerId,
        playerPosition: currentPlayer.position,
      };

      const newCurrentTrick = [...prev.currentTrick, newPlayedCard];
      const newLeadSuit = prev.currentTrick.length === 0 ? card.suit : prev.leadSuit;

      // 检查一轮是否结束
      if (newCurrentTrick.length === 4) {
        const winner = findWinningCard(newCurrentTrick, prev.trumpSuit, newLeadSuit);

        if (winner) {
          const winningPlayer = newPlayers.find(p => p.id === winner.playerId)!;
          const newScores = {
            ...prev.scores,
            [winningPlayer.team]: prev.scores[winningPlayer.team] + 1,
          };

          // 检查是否有队伍获胜
          const winningTeam = newScores.team1 >= 7 ? 'team1' : newScores.team2 >= 7 ? 'team2' : null;

          return {
            ...prev,
            players: newPlayers,
            currentTrick: newCurrentTrick,
            leadSuit: newLeadSuit,
            scores: newScores,
            winningTeam,
            phase: winningTeam ? 'finished' : 'playing' as GamePhase,
          };
        }
      }

      return {
        ...prev,
        players: newPlayers,
        currentTrick: newCurrentTrick,
        leadSuit: newLeadSuit,
        currentPlayerIndex: (prev.currentPlayerIndex + 1) % 4,
      };
    });
  }, []);

  // 清空当前轮，开始新轮
  const clearTrick = useCallback(() => {
    setGameState(prev => {
      if (prev.currentTrick.length !== 4) return prev;

      const winner = findWinningCard(prev.currentTrick, prev.trumpSuit, prev.leadSuit!);
      if (!winner) return prev;

      const winnerIndex = prev.players.findIndex(p => p.id === winner.playerId);

      return {
        ...prev,
        currentTrick: [],
        leadSuit: null,
        currentPlayerIndex: winnerIndex,
        firstPlayerIndex: winnerIndex,
        trickNumber: prev.trickNumber + 1,
      };
    });
  }, []);

  // 重置游戏
  const resetGame = useCallback(() => {
    setGameState({
      players: createInitialPlayers(),
      deck: [],
      currentPlayerIndex: 0,
      firstPlayerIndex: 0,
      trumpSuit: null,
      currentTrick: [],
      leadSuit: null,
      scores: { team1: 0, team2: 0 },
      winningTeam: null,
      phase: 'determine-first',
      trickNumber: 0,
    });
  }, []);

  return {
    gameState,
    startDetermineFirstPlayer,
    startDealing,
    selectTrumpSuit,
    playCard,
    clearTrick,
    resetGame,
    autoSelectTrumpForAI,
  };
}

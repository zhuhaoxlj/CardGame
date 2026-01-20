import { useState, useEffect } from 'react';
import { useGameState } from '../hooks/useGameState';
import { PlayerArea } from './PlayerArea';
import { TrickArea } from './TrickArea';
import { TrumpSelector } from './TrumpSelector';
import { ScoreBoard } from './ScoreBoard';
import type { GameState, Card, Suit, PlayedCard } from '../types/game';
import { isPlayValid } from '../utils/gameLogic';

export function Game() {
  const {
    gameState,
    startDetermineFirstPlayer,
    startDealing,
    selectTrumpSuit,
    playCard,
    clearTrick,
    resetGame,
    autoSelectTrumpForAI,
  } = useGameState();

  const [showDetermining, setShowDetermining] = useState(true);
  const [showResult, setShowResult] = useState(false);
  const [showRules, setShowRules] = useState(false);

  // AI出牌逻辑
  useEffect(() => {
    if (gameState.phase !== 'playing') return;
    if (gameState.currentTrick.length === 4) {
      // 等待玩家看到结果后清空
      const timer = setTimeout(() => {
        clearTrick();
      }, 1500);
      return () => clearTimeout(timer);
    }

    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.position !== 'bottom') {
      // AI出牌
      const timer = setTimeout(() => {
        const validCards = currentPlayer.hand.filter(card =>
          isPlayValid(card, currentPlayer.hand, gameState.leadSuit)
        );
        const randomCard = validCards[Math.floor(Math.random() * validCards.length)];
        playCard(currentPlayer.id, randomCard);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [gameState.phase, gameState.currentPlayerIndex, gameState.currentTrick.length, gameState.players, gameState.leadSuit, playCard, clearTrick]);

  const handleCardClick = (cardId: string) => {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.position !== 'bottom') return;

    const card = currentPlayer.hand.find(c => c.id === cardId);
    if (!card) return;

    if (isPlayValid(card, currentPlayer.hand, gameState.leadSuit)) {
      playCard(currentPlayer.id, card);
    }
  };

  const isPlayableCard = (cardId: string) => {
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (currentPlayer.position !== 'bottom') return false;
    const card = currentPlayer.hand.find(c => c.id === cardId);
    if (!card) return false;
    return isPlayValid(card, currentPlayer.hand, gameState.leadSuit);
  };

  const handleStartGame = () => {
    startDetermineFirstPlayer();
    setShowDetermining(false);
  };

  const handleContinueDealing = () => {
    startDealing();
  };

  const handleSelectTrump = (suit: Suit) => {
    selectTrumpSuit(suit);
  };

  const handleResetGame = () => {
    resetGame();
    setShowResult(false);
    setShowDetermining(true);
  };

  // 检查游戏是否结束
  useEffect(() => {
    if (gameState.phase === 'finished') {
      setShowResult(true);
    }
  }, [gameState.phase]);

  // AI 一号玩家自动选择主花色
  useEffect(() => {
    if (gameState.phase === 'select-trump') {
      const firstPlayer = gameState.players[gameState.firstPlayerIndex];
      if (firstPlayer.position !== 'bottom') {
        // AI 一号玩家，自动选择
        const timer = setTimeout(() => {
          autoSelectTrumpForAI();
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [gameState.phase, gameState.firstPlayerIndex, gameState.players, autoSelectTrumpForAI]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 to-green-800 p-4 relative">
      {/* 规则按钮 */}
      <button
        onClick={() => setShowRules(true)}
        className="fixed top-4 right-4 z-40 px-4 py-2 bg-white bg-opacity-90 rounded-lg shadow-lg hover:bg-opacity-100 transition-all flex items-center gap-2"
      >
        <span className="text-xl">📖</span>
        <span className="text-sm font-medium">规则</span>
      </button>

      {gameState.phase === 'determine-first' && showDetermining && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 shadow-2xl max-w-md text-center">
            <h1 className="text-3xl font-bold mb-4">四人纸牌游戏</h1>
            <div className="text-gray-600 mb-6">
              <p className="mb-2">游戏规则：</p>
              <ul className="text-left text-sm space-y-1">
                <li>• 4人参与，两两组队（A&C vs B&D）</li>
                <li>• 每人发13张牌，首局发一张决定一号玩家</li>
                <li>• 一号玩家选择主花色</li>
                <li>• 先赢得7轮的队伍获胜</li>
              </ul>
            </div>
            <button
              onClick={handleStartGame}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              开始游戏
            </button>
          </div>
        </div>
      )}

      {gameState.phase === 'determine-first' && !showDetermining && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 shadow-2xl max-w-md">
            <h2 className="text-2xl font-bold mb-4 text-center">确定一号玩家</h2>
            <p className="text-gray-600 mb-4">每人发一张牌，比大小决定一号玩家：</p>
            <div className="grid grid-cols-2 gap-4 mb-6">
              {gameState.players.map((player, index) => (
                <div key={player.id} className="text-center">
                  <div className="text-sm font-medium mb-2">{player.name}</div>
                  {player.hand.length > 0 && (
                    <div className={`text-3xl ${player.hand[0].suit === 'hearts' || player.hand[0].suit === 'diamonds' ? 'text-red-600' : 'text-gray-900'}`}>
                      {player.hand[0].rank}{player.hand[0].suit === 'spades' ? '♠' : player.hand[0].suit === 'hearts' ? '♥' : player.hand[0].suit === 'diamonds' ? '♦' : '♣'}
                    </div>
                  )}
                  {index === gameState.firstPlayerIndex && (
                    <div className="text-yellow-500 font-bold mt-2">← 一号玩家</div>
                  )}
                </div>
              ))}
            </div>
            <button
              onClick={handleContinueDealing}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              继续发牌
            </button>
          </div>
        </div>
      )}

      {gameState.phase === 'select-trump' && gameState.players[gameState.firstPlayerIndex].position === 'bottom' && (
        <TrumpSelector
          onSelect={handleSelectTrump}
          hand={gameState.players[gameState.firstPlayerIndex].hand}
        />
      )}

      {showResult && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 shadow-2xl max-w-md text-center">
            <h2 className="text-3xl font-bold mb-4">游戏结束！</h2>
            <div className="text-6xl mb-4">
              {gameState.winningTeam === 'team1' ? '🎉' : '🏆'}
            </div>
            <p className="text-xl mb-2">
              {gameState.winningTeam === 'team1' ? 'A & C 队' : 'B & D 队'} 获胜！
            </p>
            <p className="text-gray-600 mb-6">
              最终比分: {gameState.scores.team1} - {gameState.scores.team2}
            </p>
            <button
              onClick={handleResetGame}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              再来一局
            </button>
          </div>
        </div>
      )}

      {/* 规则弹窗 */}
      {showRules && (
        <div className="fixed top-16 right-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl w-80 max-h-[70vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">游戏规则</h2>
              <button
                onClick={() => setShowRules(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="text-gray-700 space-y-4 text-sm">
              <div>
                <h3 className="font-bold mb-2">👥 玩家配置</h3>
                <p>4人参与，两两组队，同队玩家面对面落座（A&amp;C 一队、B&amp;D 一队）</p>
              </div>

              <div>
                <h3 className="font-bold mb-2">🎴 确定一号玩家</h3>
                <p>给每个玩家发一张牌比大小，谁的牌大谁是一号玩家（只比牌面数字：A &gt; K &gt; Q &gt; J &gt; 10 &gt; ... &gt; 2）</p>
              </div>

              <div>
                <h3 className="font-bold mb-2">🃏 发牌流程</h3>
                <ol className="list-decimal list-inside space-y-1">
                  <li>第一轮先给每人发 5 张牌</li>
                  <li>由一号玩家根据手上的 5 张牌确定本局主花色</li>
                  <li>确定主花色后，继续发第二轮、第三轮牌，每轮各给每人发 4 张</li>
                  <li>最终每人手握 13 张牌（5+4+4），52 张牌发完</li>
                </ol>
              </div>

              <div>
                <h3 className="font-bold mb-2">🎯 出牌规则</h3>
                <ol className="list-decimal list-inside space-y-1">
                  <li>由一号玩家先出首张牌，其出的花色为本轮领出牌色</li>
                  <li>其余玩家按顺序依次出牌</li>
                  <li>玩家出牌时，手中有领出牌色必须出，无领出牌色可出其他花色</li>
                </ol>
              </div>

              <div>
                <h3 className="font-bold mb-2">🏆 牌面大小判定</h3>
                <ol className="list-decimal list-inside space-y-1">
                  <li>先比花色，优先级：主花色 ＞ 本轮领出牌色 ＞ 黑桃 ＞ 红心 ＞ 梅花 ＞ 方块</li>
                  <li>花色相同时比牌面数字，A 最大，依次递减，2 最小</li>
                  <li>4 张牌中牌面最大的玩家所属队伍，拿下本轮胜利并获得下一轮出牌权</li>
                </ol>
              </div>

              <div>
                <h3 className="font-bold mb-2">🎊 获胜规则</h3>
                <p>重复出牌比拼，率先累计拿下 7 轮胜利的队伍，赢得本局游戏</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <ScoreBoard
          scores={gameState.scores}
          trumpSuit={gameState.trumpSuit}
          trickNumber={gameState.trickNumber}
        />

        <div className="grid grid-cols-3 grid-rows-3 gap-4 mt-8 items-center">
          {/* 顶部玩家 (C) */}
          <div className="col-start-2">
            <PlayerArea
              player={gameState.players[2]}
              isCurrentPlayer={gameState.currentPlayerIndex === 2}
            />
          </div>

          {/* 左侧玩家 (B) */}
          <div className="col-start-1 row-start-2">
            <PlayerArea
              player={gameState.players[1]}
              isCurrentPlayer={gameState.currentPlayerIndex === 1}
            />
          </div>

          {/* 中央出牌区 */}
          <div className="col-start-2 row-start-2 flex items-center justify-center">
            <TrickArea playedCards={gameState.currentTrick} />
          </div>

          {/* 右侧玩家 (D) */}
          <div className="col-start-3 row-start-2">
            <PlayerArea
              player={gameState.players[3]}
              isCurrentPlayer={gameState.currentPlayerIndex === 3}
            />
          </div>

          {/* 底部玩家 (A - 你) */}
          <div className="col-start-2">
            <PlayerArea
              player={gameState.players[0]}
              isCurrentPlayer={gameState.currentPlayerIndex === 0}
              onCardClick={handleCardClick}
              isPlayableCard={isPlayableCard}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

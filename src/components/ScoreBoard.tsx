import type { Suit } from '../types/game';
import { SUIT_SYMBOLS } from '../types/game';

interface ScoreBoardProps {
  scores: { team1: number; team2: number };
  trumpSuit: Suit | null;
  trickNumber: number;
}

export function ScoreBoard({ scores, trumpSuit, trickNumber }: ScoreBoardProps) {
  const getSuitColor = (suit: Suit) => {
    return suit === 'hearts' || suit === 'diamonds' ? 'text-red-600' : 'text-gray-900';
  };

  return (
    <div className="flex gap-8 items-center justify-center">
      <div className="text-center">
        <div className="text-sm text-gray-500">A & C 队</div>
        <div className="text-3xl font-bold text-blue-600">{scores.team1}</div>
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="text-sm text-gray-500">第 {trickNumber} 轮</div>
        {trumpSuit && (
          <div className="px-3 py-1 bg-yellow-100 rounded-full text-sm">
            主: <span className={getSuitColor(trumpSuit)}>{SUIT_SYMBOLS[trumpSuit]}</span>
          </div>
        )}
      </div>
      <div className="text-center">
        <div className="text-sm text-gray-500">B & D 队</div>
        <div className="text-3xl font-bold text-red-600">{scores.team2}</div>
      </div>
    </div>
  );
}

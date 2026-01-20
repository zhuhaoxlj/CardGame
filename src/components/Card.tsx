import type { Card as CardType } from '../types/game';
import { SUIT_SYMBOLS, SUIT_NAMES } from '../types/game';

interface CardProps {
  card: CardType;
  onClick?: () => void;
  disabled?: boolean;
  isPlayable?: boolean;
  showFace?: boolean;
}

export function Card({ card, onClick, disabled = false, isPlayable = true, showFace = true }: CardProps) {
  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';

  return (
    <button
      onClick={onClick}
      disabled={disabled || !isPlayable}
      className={`
        relative w-16 h-24 rounded-lg border-2 transition-all duration-200
        ${showFace
          ? `bg-white border-gray-300 shadow-md hover:shadow-lg hover:-translate-y-1`
          : `bg-gradient-to-br from-blue-800 to-blue-900 border-blue-700`
        }
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${!isPlayable ? 'opacity-60 cursor-not-allowed' : ''}
        ${isPlayable && !disabled ? 'hover:scale-105' : ''}
      `}
    >
      {showFace ? (
        <div className={`flex flex-col items-center justify-center h-full ${isRed ? 'text-red-600' : 'text-gray-900'}`}>
          <div className="text-2xl font-bold">{card.rank}</div>
          <div className="text-3xl">{SUIT_SYMBOLS[card.suit]}</div>
          <div className="text-xs mt-1 text-gray-500">{SUIT_NAMES[card.suit]}</div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-full">
          <div className="w-12 h-12 border-2 border-blue-400 rounded-full opacity-50" />
        </div>
      )}
    </button>
  );
}

import type { Suit } from '../types/game';
import { SUIT_NAMES, SUIT_SYMBOLS } from '../types/game';

interface TrumpSelectorProps {
  onSelect: (suit: Suit) => void;
  hand: { suit: Suit }[];
}

export function TrumpSelector({ onSelect, hand }: TrumpSelectorProps) {
  const suits: Suit[] = ['spades', 'hearts', 'diamonds', 'clubs'];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-8 shadow-2xl max-w-md">
        <h2 className="text-2xl font-bold mb-4 text-center">选择主花色</h2>
        <p className="text-gray-600 mb-6 text-center">你是一号玩家，请选择本局的主花色</p>
        <div className="grid grid-cols-2 gap-4">
          {suits.map(suit => {
            const isRed = suit === 'hearts' || suit === 'diamonds';
            const count = hand.filter(c => c.suit === suit).length;
            return (
              <button
                key={suit}
                onClick={() => onSelect(suit)}
                className={`
                  p-6 rounded-lg border-2 transition-all duration-200
                  ${isRed ? 'text-red-600 border-red-300 hover:bg-red-50' : 'text-gray-900 border-gray-300 hover:bg-gray-50'}
                  hover:shadow-lg hover:-translate-y-1 hover:border-current
                `}
              >
                <div className="text-4xl mb-2">{SUIT_SYMBOLS[suit]}</div>
                <div className="text-lg font-medium">{SUIT_NAMES[suit]}</div>
                <div className="text-sm text-gray-500 mt-1">{count} 张</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
